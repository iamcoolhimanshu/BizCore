import React, { useEffect, useState } from "react";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, IconButton,
  Snackbar, Alert, Dialog, DialogContent, DialogActions,
  TextField, Grid, Chip, TablePagination, Divider, Tooltip,
  InputAdornment
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import TagIcon from "@mui/icons-material/Tag";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import api from "../../api/api";

const BC = "#CBD5E1", BCH = "#94A3B8", BCF = "#16a34a";
const TC = "#1E293B", PLC = "#94A3B8", FS = "14px", R = "10px", H = "44px";

const rootSx = {
  borderRadius: R, background: "#fff", fontSize: FS, color: TC,
  "& fieldset": { borderColor: BC, borderWidth: "1.5px" },
  "&:hover fieldset": { borderColor: BCH },
  "&.Mui-focused fieldset": { borderColor: BCF, borderWidth: "2px" },
};
const inSx = {
  width: "100%",
  "& .MuiOutlinedInput-root": { ...rootSx, height: H },
  "& .MuiInputBase-input": { padding: "0 14px", fontSize: FS, color: TC, "&::placeholder": { color: PLC, opacity: 1 } },
};

const BLANK = { sequenceName: "", sequenceCode: "", demonstration: "", prefix: "", suffix: "", separator: "", sequenceSize: 8, startingNo: 1, currentNo: 1, description: "" };

const buildPreview = f => {
  const sep = f.separator || "";
  const size = parseInt(f.sequenceSize, 10) || 4;
  const num = String(parseInt(f.startingNo, 10) || 1).padStart(size, "0");
  return [f.prefix, num, f.suffix].filter(Boolean).join(sep) || "—";
};

const Lbl = ({ c, req }) => (
  <Typography component="label" sx={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#475569", letterSpacing: "0.06em", textTransform: "uppercase", mb: "6px" }}>
    {c}{req && <span style={{ color: "#EF4444", marginLeft: 3 }}>*</span>}
  </Typography>
);
const FF = ({ label, req, children }) => <Box sx={{ display: "flex", flexDirection: "column", width: "100%" }}><Lbl c={label} req={req} />{children}</Box>;
const SL = ({ children, mt = 0 }) => <Typography sx={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#16a34a", mb: 0.5, mt }}>{children}</Typography>;
const ROW = { display: "flex", gap: "16px", width: "100%", mb: 2 };
const COL = { flex: "1 1 0%", minWidth: 0 };

export default function DocumentSequence() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rpp, setRpp] = useState(10);
  const [notify, setNotify] = useState({ open: false, msg: "", type: "success" });
  const [confirmDel, setConfirmDel] = useState({ open: false, id: null, name: "" });

  const show = (msg, type = "success") => setNotify({ open: true, msg, type });
  useEffect(() => { load(); }, []);
  const load = async () => { try { const r = await api.get("/api/document_sequence"); setRows(r.data); } catch { show("Load failed", "error"); } };
  const hc = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const openAdd = () => { setForm(BLANK); setEditId(null); setOpen(true); };
  const openEdit = row => {
    setForm({ sequenceName: row.sequenceName || "", sequenceCode: row.sequenceCode || "", demonstration: row.demonstration || "", prefix: row.prefix || "", suffix: row.suffix || "", separator: row.separator || "", sequenceSize: row.sequenceSize ?? 8, startingNo: row.startingNo ?? 1, currentNo: row.currentNo ?? 1, description: row.description || "" });
    setEditId(row.id); setOpen(true);
  };

  const submit = async () => {
    if (!form.sequenceName || !form.sequenceCode || !form.prefix) { show("Name, Code & Prefix required", "error"); return; }
    const p = { ...form, sequenceSize: Number(form.sequenceSize) || 8, startingNo: Number(form.startingNo) || 1, currentNo: Number(form.currentNo) || 1 };
    try {
      editId ? await api.put(`/api/document_sequence/${editId}`, p) : await api.post("/api/document_sequence", p);
      show(editId ? "Sequence updated successfully!" : "Sequence created successfully!");
      setOpen(false); load();
    } catch (e) { show(e?.response?.data?.message || "Save failed", "error"); }
  };

  const askDelete = (id, name) => setConfirmDel({ open: true, id, name });
  const confirmDelete = async () => {
    try { await api.delete(`/api/document_sequence/${confirmDel.id}`); show("Sequence deleted successfully!", "warning"); load(); }
    catch { show("Delete failed", "error"); }
    setConfirmDel({ open: false, id: null, name: "" });
  };
  const reset = async id => { try { await api.put(`/api/document_sequence/${id}/reset`); show("Sequence reset"); load(); } catch { show("Reset failed", "error"); } };

  const filtered = rows.filter(r =>
    (r.sequenceName || "").toLowerCase().includes(search.toLowerCase()) ||
    (r.sequenceCode || "").toLowerCase().includes(search.toLowerCase())
  );

  const TF = (name, placeholder, type = "text") => (
    <TextField name={name} value={form[name] ?? ""} onChange={hc} fullWidth placeholder={placeholder} type={type} sx={inSx} inputProps={type === "number" ? { min: 0 } : undefined} />
  );

  const kpis = [
    { label: "TOTAL SEQUENCES", v: rows.length, sub: "All defined sequences", icon: <FormatListNumberedIcon sx={{ fontSize: 38, color: "rgba(255,255,255,0.3)" }} />, grad: "linear-gradient(135deg,#1565C0 0%,#1E88E5 60%,#42A5F5 100%)" },
    { label: "IN USE", v: rows.filter(r => r.currentNo > 1).length, sub: "With transactions", icon: <AutorenewIcon sx={{ fontSize: 38, color: "rgba(255,255,255,0.3)" }} />, grad: "linear-gradient(135deg,#1B5E20 0%,#388E3C 60%,#66BB6A 100%)" },
  ];

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, width: "100%", boxSizing: "border-box", overflow: "hidden" }}>

      {/* ── Page Header ── */}
      <Box sx={{
        borderRadius: "16px", px: { xs: 2, sm: 3 }, py: 2.2, mb: 3,
        background: "linear-gradient(90deg,#1B5E20 0%,#2E7D32 40%,#388E3C 70%,#00897B 100%)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 1.5, minWidth: 0,
      }}>
        <Box display="flex" alignItems="center" gap={1.8} sx={{ minWidth: 0 }}>
          <Box sx={{ width: 44, height: 44, borderRadius: "11px", background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <TagIcon sx={{ fontSize: 24, color: "#fff" }} />
          </Box>
          <Box>
            <Typography sx={{ fontSize: 20, fontWeight: 700, color: "#fff", lineHeight: 1.2 }}>Document Sequences</Typography>
            <Typography sx={{ fontSize: 12.5, color: "rgba(255,255,255,0.72)" }}>Define prefix, separator, size and starting number</Typography>
          </Box>
        </Box>
        <Button startIcon={<AddIcon />} onClick={openAdd}
          sx={{ borderRadius: "10px", px: 2.5, py: 0.9, fontWeight: 600, fontSize: 14, textTransform: "none", background: "rgba(255,255,255,0.95)", color: "#2E7D32", "&:hover": { background: "#fff" }, flexShrink: 0, whiteSpace: "nowrap" }}>
          New Sequence
        </Button>
      </Box>

      {/* ── KPI Cards ── */}
      <Grid container spacing={1.5} mb={2}>
        {kpis.map((k, i) => (
          <Grid item xs={12} sm={6} key={i}>
            <Box
              sx={{
                borderRadius: "10px",
                p: { xs: 1.2, sm: 1.5 },
                background: k.grad,
                color: "#fff",
                position: "relative",
                overflow: "hidden",
                minHeight: { xs: 70, sm: 85 }
              }}
            >
              <Typography
                sx={{
                  fontSize: { xs: 8, sm: 9 },
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  opacity: 0.8,
                  mb: 0.3,
                  textTransform: "uppercase"
                }}
              >
                {k.label}
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: 26, sm: 32 },
                  fontWeight: 700,
                  lineHeight: 1,
                  mb: 0.2
                }}
              >
                {k.v}
              </Typography>

              <Typography
                sx={{
                  fontSize: { xs: 9, sm: 10 },
                  opacity: 0.75
                }}
              >
                {k.sub}
              </Typography>

              <Box
                sx={{
                  position: "absolute",
                  right: 10,
                  top: "50%",
                  transform: "translateY(-50%) scale(0.8)"
                }}
              >
                {k.icon}
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>

      {/* Search */}
      <Box display="flex" gap={2} mb={2.5} alignItems="center" flexWrap="wrap">
        <TextField size="small" placeholder="Search by name or code…" value={search} onChange={e => setSearch(e.target.value)}
          sx={{ width: { xs: "100%", sm: 340 }, "& .MuiOutlinedInput-root": { borderRadius: "10px", background: "#fff", height: "40px", "& fieldset": { borderColor: BC }, "&:hover fieldset": { borderColor: BCH }, "&.Mui-focused fieldset": { borderColor: "#16a34a" } } }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: "#94A3B8", fontSize: 18 }} /></InputAdornment> }} />
        <Typography sx={{ ml: { xs: 0, sm: "auto" }, fontSize: 13, color: "#94A3B8" }}>{filtered.length} sequences</Typography>
      </Box>

      {/* Table */}
      <TableContainer component={Paper} sx={{ borderRadius: "12px", overflow: "auto", border: "1px solid #E2E8F0", boxShadow: "0 1px 6px rgba(0,0,0,0.06)" }}>
        <Table sx={{ minWidth: 700 }}>
          <TableHead sx={{ background: "#F8FAFC" }}>
            <TableRow>
              {["Name", "Code", "Prefix", "Suffix", "Sep", "Size", "Starting", "Current", "Actions"].map(h => (
                <TableCell key={h} sx={{ fontWeight: 700, fontSize: "11px", letterSpacing: "0.07em", textTransform: "uppercase", color: "#94A3B8", py: "13px", borderBottom: "1px solid #E2E8F0", whiteSpace: "nowrap" }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.slice(page * rpp, page * rpp + rpp).length === 0
              ? <TableRow><TableCell colSpan={9} align="center" sx={{ py: 6, color: "#94A3B8" }}>No sequences found.</TableCell></TableRow>
              : filtered.slice(page * rpp, page * rpp + rpp).map(r => (
                <TableRow key={r.id} sx={{ "&:hover": { background: "#F8FAFC" }, "&:last-child td": { border: 0 } }}>
                  <TableCell sx={{ py: "12px", borderBottom: "1px solid #F1F5F9" }}><Typography fontWeight={600} fontSize={13} color={TC}>{r.sequenceName}</Typography></TableCell>
                  <TableCell sx={{ py: "12px", borderBottom: "1px solid #F1F5F9" }}><Chip label={r.sequenceCode} size="small" sx={{ fontWeight: 600, fontSize: 11, background: "#DBEAFE", color: "#1D4ED8" }} /></TableCell>
                  <TableCell sx={{ py: "12px", borderBottom: "1px solid #F1F5F9", fontSize: 13, color: TC }}>{r.prefix}</TableCell>
                  <TableCell sx={{ py: "12px", borderBottom: "1px solid #F1F5F9", fontSize: 13, color: TC }}>{r.suffix || "—"}</TableCell>
                  <TableCell sx={{ py: "12px", borderBottom: "1px solid #F1F5F9", fontSize: 13, color: TC }}>{r.separator || "—"}</TableCell>
                  <TableCell sx={{ py: "12px", borderBottom: "1px solid #F1F5F9", fontSize: 13, color: TC }}>{r.sequenceSize}</TableCell>
                  <TableCell sx={{ py: "12px", borderBottom: "1px solid #F1F5F9", fontSize: 13, color: TC }}>{r.startingNo}</TableCell>
                  <TableCell sx={{ py: "12px", borderBottom: "1px solid #F1F5F9", fontSize: 13, color: TC }}>{r.currentNo}</TableCell>
                  <TableCell sx={{ py: "12px", borderBottom: "1px solid #F1F5F9", whiteSpace: "nowrap" }}>
                    <Tooltip title="Reset"><IconButton size="small" onClick={() => reset(r.id)} sx={{ color: "#D97706", background: "#FEF3C7", borderRadius: "8px", p: 0.75, mr: 0.5, "&:hover": { background: "#FDE68A" } }}><RefreshIcon sx={{ fontSize: 15 }} /></IconButton></Tooltip>
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => openEdit(r)} sx={{ color: "#2563EB", background: "#EFF6FF", borderRadius: "8px", p: 0.75, mr: 0.5, "&:hover": { background: "#DBEAFE" } }}><EditIcon sx={{ fontSize: 15 }} /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" onClick={() => askDelete(r.id, r.sequenceName)} sx={{ color: "#EF4444", background: "#FEF2F2", borderRadius: "8px", p: 0.75, "&:hover": { background: "#FEE2E2" } }}><DeleteIcon sx={{ fontSize: 15 }} /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        <TablePagination rowsPerPageOptions={[5, 10, 20]} component="div" count={filtered.length} rowsPerPage={rpp} page={page}
          onPageChange={(_, np) => setPage(np)} onRowsPerPageChange={e => { setRpp(parseInt(e.target.value, 10)); setPage(0); }} />
      </TableContainer>

      {/* ── Delete Confirmation ── */}
      <Dialog open={confirmDel.open} onClose={() => setConfirmDel({ open: false, id: null, name: "" })} maxWidth="xs" fullWidth
        PaperProps={{ sx: { borderRadius: "16px", overflow: "hidden" } }}>
        <Box sx={{ px: 3, pt: 3, pb: 2, textAlign: "center" }}>
          <Box sx={{ width: 56, height: 56, borderRadius: "50%", background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 2 }}>
            <WarningAmberIcon sx={{ fontSize: 28, color: "#EF4444" }} />
          </Box>
          <Typography sx={{ fontWeight: 700, fontSize: 16, color: TC, mb: 1 }}>Delete Sequence?</Typography>
          <Typography sx={{ fontSize: 13, color: "#64748B" }}>Are you sure you want to delete <strong>"{confirmDel.name}"</strong>? This action cannot be undone.</Typography>
        </Box>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1.5, justifyContent: "center" }}>
          <Button onClick={() => setConfirmDel({ open: false, id: null, name: "" })}
            sx={{ borderRadius: "10px", px: 3, py: 1, fontWeight: 500, fontSize: 14, textTransform: "none", color: "#475569", border: "1.5px solid #CBD5E1", background: "#fff", minWidth: 100 }}>Cancel</Button>
          <Button variant="contained" onClick={confirmDelete}
            sx={{ borderRadius: "10px", px: 3, py: 1, fontWeight: 600, fontSize: 14, textTransform: "none", background: "#EF4444", "&:hover": { background: "#DC2626" }, minWidth: 100 }}>Delete</Button>
        </DialogActions>
      </Dialog>

      {/* ── Form Dialog ── */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: "16px", maxHeight: "92vh", display: "flex", flexDirection: "column", overflow: "hidden" } }}>
        <Box sx={{ background: "linear-gradient(90deg,#1B5E20 0%,#2E7D32 50%,#00897B 100%)", px: 3, py: 1.8, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <Box display="flex" alignItems="center" gap={1.2}>
            <Box sx={{ width: 32, height: 32, borderRadius: "8px", background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <TagIcon sx={{ fontSize: 16, color: "#fff" }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14, lineHeight: 1.3, color: "#fff" }}>{editId ? "Edit Sequence" : "Add Document Sequence"}</Typography>
              <Typography sx={{ fontSize: 10.5, color: "rgba(255,255,255,0.65)" }}>Define prefix, separator, size and starting number</Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setOpen(false)} sx={{ color: "#fff", opacity: 0.7, p: 0.5, "&:hover": { opacity: 1, background: "rgba(255,255,255,0.12)" } }}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
        </Box>

        {/* Live preview */}
        <Box sx={{ background: "#F0FDF4", borderBottom: "1px solid #BBF7D0", px: 3, py: 1.5, textAlign: "center", flexShrink: 0 }}>
          <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#166534", letterSpacing: "0.1em", textTransform: "uppercase", mb: 0.3 }}>Live Preview</Typography>
          <Typography sx={{ fontSize: 22, fontWeight: 800, color: "#14532D", fontFamily: "monospace" }}>{buildPreview(form)}</Typography>
        </Box>

        <DialogContent sx={{ background: "#F8FAFC", px: 3, py: 2.5, overflowY: "auto", flex: 1 }}>
          <SL>Identity</SL>
          <Divider sx={{ mb: 2, borderColor: "#E2E8F0" }} />
          <Box sx={ROW}>
            <Box sx={COL}><FF label="Sequence Name" req>{TF("sequenceName", "e.g. Invoice India")}</FF></Box>
            <Box sx={COL}><FF label="Sequence Code" req>{TF("sequenceCode", "e.g. INV-IN")}</FF></Box>
          </Box>
          <Box sx={{ mb: 2 }}>
            <FF label="Demonstration / Description">{TF("demonstration", "Used for CRM invoices")}</FF>
          </Box>
          <SL mt={0.5}>Format</SL>
          <Divider sx={{ mb: 2, borderColor: "#E2E8F0" }} />
          <Box sx={ROW}>
            <Box sx={COL}><FF label="Prefix" req>{TF("prefix", "INV")}</FF></Box>
            <Box sx={COL}><FF label="Suffix">{TF("suffix", "IND")}</FF></Box>
            <Box sx={COL}><FF label="Separator">{TF("separator", "e.g. -")}</FF></Box>
          </Box>
          <Box sx={ROW}>
            <Box sx={COL}><FF label="Sequence Size (digits)">{TF("sequenceSize", "8", "number")}</FF></Box>
            <Box sx={COL}><FF label="Starting Number">{TF("startingNo", "1", "number")}</FF></Box>
            <Box sx={COL}><FF label="Current Number">{TF("currentNo", "1", "number")}</FF></Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, background: "#fff", borderTop: "1px solid #E2E8F0", gap: 1.5, flexShrink: 0 }}>
          <Button onClick={() => setOpen(false)} sx={{ borderRadius: "10px", px: 3, py: 1.1, fontWeight: 500, fontSize: 14, textTransform: "none", color: "#475569", border: "1.5px solid #CBD5E1", background: "#fff" }}>Cancel</Button>
          <Button variant="contained" onClick={submit}
            sx={{ borderRadius: "10px", px: 3, py: 1.1, fontWeight: 600, fontSize: 14, textTransform: "none", background: "linear-gradient(90deg,#2E7D32,#00897B)", "&:hover": { background: "linear-gradient(90deg,#1B5E20,#00695C)" } }}>
            {editId ? "Update Sequence" : "Create Sequence"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={notify.open} autoHideDuration={3500} anchorOrigin={{ vertical: "top", horizontal: "right" }} onClose={() => setNotify(n => ({ ...n, open: false }))}>
        <Alert severity={notify.type} variant="filled" sx={{ borderRadius: "10px", fontWeight: 600 }}>{notify.msg}</Alert>
      </Snackbar>
    </Box>
  );
}