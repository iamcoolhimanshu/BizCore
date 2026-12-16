import React, { useEffect, useState } from "react";
import { getDropdownValues } from "../../data/dropdownService";
import {
  Box, Typography, Button, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper, Dialog, DialogContent, DialogActions,
  TextField, MenuItem, IconButton, Grid, Snackbar, Alert,
  Avatar, Chip, Divider, Tooltip, InputAdornment, Select, MenuItem as MItem, FormControl
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CallIcon from "@mui/icons-material/Call";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import CallMadeIcon from "@mui/icons-material/CallMade";
import CallReceivedIcon from "@mui/icons-material/CallReceived";
import api from "../../api/api";
import CRM from "../../components/crmTheme";


const H = "38px", R = "8px", BC = "#CBD5E1", BCH = "#94A3B8", BCF = "#3B82F6", FS = "13px", TC = "#1E293B", PLC = "#94A3B8";

const TX = {
  width: "100%",
  "& .MuiOutlinedInput-root": { height: H, borderRadius: R, background: "#fff", fontSize: FS, "& fieldset": { borderColor: BC, borderWidth: "1.5px" }, "&:hover fieldset": { borderColor: BCH }, "&.Mui-focused fieldset": { borderColor: BCF, borderWidth: "2px" } },
  "& .MuiInputBase-input": { height: H, padding: "0 12px", boxSizing: "border-box", fontSize: FS, color: TC, "&::placeholder": { color: PLC, opacity: 1 } },
};
const SEL_ROOT = {
  width: "100%", height: H, borderRadius: R, background: "#fff", fontSize: FS,
  "& .MuiOutlinedInput-notchedOutline": { borderColor: BC, borderWidth: "1.5px" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: BCH },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: BCF, borderWidth: "2px" },
  "& .MuiSelect-select": { height: `${H} !important`, minHeight: "unset !important", padding: "0 12px !important", display: "flex", alignItems: "center", boxSizing: "border-box", fontSize: FS, color: TC },
  "& .MuiSelect-icon": { color: "#64748B" },
};
const FC_WRAP = { width: "100%", height: H, "& .MuiInputBase-root": { height: H } };
const MP = { PaperProps: { sx: { borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", border: "1px solid #E2E8F0", mt: 0.5, "& .MuiMenuItem-root": { fontSize: FS, color: TC, px: 2, py: 1, mx: 0.5, my: 0.1, borderRadius: "7px", "&:hover": { background: "#EFF6FF", color: "#2563EB" }, "&.Mui-selected": { background: "#DBEAFE", color: "#1D4ED8", fontWeight: 600 } } } }, MenuListProps: { sx: { p: 0.5 } } };

const SL = ({ c = "#3B82F6", children }) => <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: c }}>{children}</Typography>;
const Lbl = ({ children, req }) => <Typography component="label" sx={{ fontSize: "10.5px", fontWeight: 700, color: "#64748B", letterSpacing: "0.06em", textTransform: "uppercase", mb: "5px", display: "block" }}>{children}{req && <span style={{ color: "#EF4444", marginLeft: 3 }}>*</span>}</Typography>;
const FF = ({ label, req, children }) => <Box sx={{ display: "flex", flexDirection: "column", width: "100%", minWidth: 0 }}><Lbl req={req}>{label}</Lbl>{children}</Box>;
const ROW = { display: "flex", gap: "16px", width: "100%", mb: 2 };
const COL = { flex: "1 1 0%", minWidth: 0 };

export default function Calls() {
  const CALL_TYPES = getDropdownValues("CALL_TYPE");
  const CALL_OUTCOMES = getDropdownValues("CALL_STATUS");

  const empty = { id: null, contact_name: "", phone: "", call_type: "", status: "", call_date: "", notes: "" };
  const [calls, setCalls] = useState([]);
  const [form, setForm] = useState(empty);
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState(false);
  const [search, setSearch] = useState("");
  const [notify, setNotify] = useState({ open: false, msg: "", type: "success" });

  const show = (msg, type = "success") => setNotify({ open: true, msg, type });
  useEffect(() => { load(); }, []);
  const load = async () => { try { const r = await api.get("/Calls"); setCalls(r.data || []); } catch { setCalls([]); } };
  const hc = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const csl = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!form.contact_name?.trim()) { show("Contact name is required", "error"); return; }
    if (!form.call_type?.trim()) { show("Call type is required", "error"); return; }
    if (!form.status?.trim()) { show("Status is required", "error"); return; }
    if (!form.call_date?.trim()) { show("Call date & time is required", "error"); return; }
    if (isNaN(new Date(form.call_date).getTime())) { show("Invalid call date & time", "error"); return; }
    edit ? await api.put(`/Calls/${form.id}`, form) : await api.post("/Calls", form);
    show(edit ? "Call updated" : "Call logged"); setOpen(false); load();
  };
  const del = async id => { await api.delete(`/Calls/${id}`); show("Deleted", "warning"); load(); };

  const sm = { Completed: { c: "#059669", bg: "#D1FAE5" }, Missed: { c: "#DC2626", bg: "#FEE2E2" }, Planned: { c: "#0891B2", bg: "#E0F2FE" } };
  const getSM = s => sm[s] || { c: "#6B7280", bg: "#F3F4F6" };
  const filtered = calls.filter(c => (c.contact_name || "").toLowerCase().includes(search.toLowerCase()));

  const TF = (name, placeholder, type = "text") => <TextField name={name} value={form[name] || ""} onChange={hc} fullWidth placeholder={placeholder} type={type} InputLabelProps={type === "datetime-local" ? { shrink: true } : undefined} sx={TX} />;
  const SEL = (key, opts, ph) => <FormControl sx={FC_WRAP}><Select value={form[key] || ""} onChange={e => csl(key, e.target.value)} displayEmpty sx={SEL_ROOT} MenuProps={MP}><MItem value=""><Typography sx={{ color: PLC, fontSize: FS }}>{ph}</Typography></MItem>{opts.map(o => <MItem key={o} value={o}>{o}</MItem>)}</Select></FormControl>;

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1500, mx: "auto" }}>


      <Grid container spacing={2} sx={{ mb: 2.5 }}>
        {[
          { l: "Total", v: calls.length, g: "linear-gradient(135deg,#1E3A8A,#2563EB)" },
          { l: "Completed", v: calls.filter(c => c.status === "Completed").length, g: "linear-gradient(135deg,#065F46,#059669)" },
          { l: "Missed", v: calls.filter(c => c.status === "Missed").length, g: "linear-gradient(135deg,#991B1B,#DC2626)" },
        ].map((k, i) => (
          <Grid item xs={12} md={4} key={i}>
            <Box sx={CRM.kpi(k.g)}>
              <Typography sx={{ fontSize: 11, fontWeight: 700, opacity: 0.8, textTransform: "uppercase", letterSpacing: "0.08em", mb: 0.5 }}>{k.l}</Typography>
              <Typography sx={{ fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{k.v}</Typography>
            </Box>
          </Grid>
        ))}
      </Grid>


      <Box sx={CRM.hdr("linear-gradient(135deg,#065F46,#059669,#0891B2)")}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <CallIcon sx={{ fontSize: 20 }} />
          <Box>
            <Typography sx={{ fontSize: 17, fontWeight: 700 }}>Call Log</Typography>
            <Typography sx={{ fontSize: 12, opacity: 0.75 }}>Track and manage all calls</Typography>
          </Box>
        </Box>
        <Button startIcon={<AddIcon />} sx={CRM.btnAdd} onClick={() => { setEdit(false); setForm(empty); setOpen(true); }}>Log Call</Button>
      </Box>


      <Box display="flex" gap={2} mb={2.5} alignItems="center">
        <TextField placeholder="Search by contact name…" value={search} onChange={e => setSearch(e.target.value)} size="small"
          sx={{ ...CRM.searchBar, width: 300 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: "#94A3B8", fontSize: 16 }} /></InputAdornment> }} />
        <Typography sx={{ ml: "auto", fontSize: 12, color: "#94A3B8" }}>{filtered.length} calls</Typography>
      </Box>


      <TableContainer component={Paper} sx={CRM.tbl}>
        <Table>
          <TableHead sx={CRM.tblHead}>
            <TableRow>{["Contact", "Phone", "Type", "Status", "Date", "Actions"].map((h, i) => <TableCell key={h} align={i === 5 ? "right" : "left"} sx={CRM.tblHeadCell}>{h}</TableCell>)}</TableRow>
          </TableHead>
          <TableBody>
            {filtered.length === 0
              ? <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6, color: "#94A3B8" }}>No calls.</TableCell></TableRow>
              : filtered.map(c => {
                const s = getSM(c.status); return (
                  <TableRow key={c.id} sx={CRM.tblRow}>
                    <TableCell sx={CRM.tblCell}>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Avatar sx={{ width: 34, height: 34, bgcolor: c.call_type === "Inbound" ? "#059669" : "#2563EB" }}>{c.call_type === "Inbound" ? <CallReceivedIcon sx={{ fontSize: 16 }} /> : <CallMadeIcon sx={{ fontSize: 16 }} />}</Avatar>
                        <Box><Typography sx={{ fontWeight: 600, fontSize: 13, color: "#0F172A" }}>{c.contact_name}</Typography><Typography sx={{ fontSize: 11, color: "#94A3B8" }}>CRM Contact</Typography></Box>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ ...CRM.tblCell, color: "#475569" }}>{c.phone}</TableCell>
                    <TableCell sx={CRM.tblCell}><Chip label={c.call_type || "—"} size="small" variant="outlined" sx={{ fontWeight: 600, fontSize: 11, borderRadius: "6px", height: 22 }} /></TableCell>
                    <TableCell sx={CRM.tblCell}><Chip label={c.status || "—"} size="small" sx={{ fontWeight: 600, fontSize: 11, borderRadius: "6px", height: 22, background: s.bg, color: s.c }} /></TableCell>
                    <TableCell sx={{ ...CRM.tblCell, color: "#64748B", fontSize: 13 }}>{c.call_date ? new Date(c.call_date).toLocaleDateString() : ""}</TableCell>
                    <TableCell align="right" sx={CRM.tblCell}>
                      <Tooltip title="Edit"><IconButton sx={CRM.editBtn} size="small" onClick={() => { setEdit(true); setForm(c); setOpen(true); }}><EditIcon sx={{ fontSize: 15 }} /></IconButton></Tooltip>
                      <Tooltip title="Delete"><IconButton sx={CRM.delBtn} size="small" onClick={() => del(c.id)}><DeleteIcon sx={{ fontSize: 15 }} /></IconButton></Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>


      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: "14px", overflow: "hidden", m: 2 } }}>

        <Box sx={{ background: "linear-gradient(135deg,#065F46,#059669)", color: "#fff", px: 3, py: 1.8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box display="flex" alignItems="center" gap={1.2}>
            <CallIcon sx={{ fontSize: 17, opacity: 0.9 }} />
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>{edit ? "Edit Call" : "Log New Call"}</Typography>
              <Typography sx={{ fontSize: 10.5, opacity: 0.65 }}>Record a call interaction</Typography>
            </Box>
          </Box>
          <IconButton onClick={() => setOpen(false)} sx={{ color: "#fff", opacity: 0.7, p: 0.5, "&:hover": { opacity: 1, background: "rgba(255,255,255,0.12)" } }}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
        </Box>

        <DialogContent sx={{ background: "#F8FAFC", px: 3, py: 2.5, overflowY: "auto" }}>
          <SL c="#059669">Call Details</SL>
          <Divider sx={{ mt: 0.8, mb: 2, borderColor: "#E2E8F0" }} />


          <Box sx={ROW}>
            <Box sx={COL}><FF label="Contact Name" req>{TF("contact_name", "Enter contact name")}</FF></Box>
            <Box sx={COL}><FF label="Phone">{TF("phone", "+91 XXXXX XXXXX")}</FF></Box>
          </Box>


          <Box sx={ROW}>
            <Box sx={COL}><FF label="Call Type">{SEL("call_type", CALL_TYPES, "Select type")}</FF></Box>
            <Box sx={COL}><FF label="Status">{SEL("status", CALL_OUTCOMES, "Select status")}</FF></Box>
          </Box>


          <Box sx={ROW}>
            <Box sx={{ width: "100%" }}><FF label="Call Date & Time">{TF("call_date", "", "datetime-local")}</FF></Box>
          </Box>


          <Box sx={{ ...ROW, mb: 0 }}>
            <Box sx={{ width: "100%" }}>
              <FF label="Notes">
                <TextField name="notes" multiline rows={4} fullWidth value={form.notes || ""} onChange={hc} placeholder="Add call notes…"
                  sx={{ ...TX, "& .MuiOutlinedInput-root": { ...TX["& .MuiOutlinedInput-root"], height: "auto" }, "& .MuiInputBase-input": { height: "auto", padding: "10px 12px", boxSizing: "border-box", fontSize: FS, color: TC, "&::placeholder": { color: PLC, opacity: 1 } } }} />
              </FF>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, background: "#fff", borderTop: "1px solid #E2E8F0", gap: 1.5 }}>
          <Button onClick={() => setOpen(false)} sx={CRM.btnS}>Cancel</Button>
          <Button variant="contained" onClick={save}
            sx={{ ...CRM.btnP, background: "linear-gradient(135deg,#065F46,#059669)", "&:hover": { background: "linear-gradient(135deg,#064E3B,#047857)" } }}>
            {edit ? "Update Call" : "Log Call"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={notify.open} autoHideDuration={3500} anchorOrigin={{ vertical: "top", horizontal: "right" }} onClose={() => setNotify(n => ({ ...n, open: false }))}>
        <Alert severity={notify.type} variant="filled" sx={{ borderRadius: "8px", fontWeight: 600 }}>{notify.msg}</Alert>
      </Snackbar>
    </Box>
  );
}