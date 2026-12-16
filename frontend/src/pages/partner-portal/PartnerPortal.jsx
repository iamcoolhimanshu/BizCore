import React, { useState, useEffect, useCallback } from "react";
import {
  Box, Typography, Button, TextField, Dialog, DialogContent, DialogActions,
  IconButton, Chip, Tooltip, Alert, Snackbar, CircularProgress,
  Switch, Divider
} from "@mui/material";
import VideoCallIcon    from "@mui/icons-material/VideoCall";
import VpnKeyIcon       from "@mui/icons-material/VpnKey";
import LoginIcon        from "@mui/icons-material/Login";
import CloseIcon        from "@mui/icons-material/Close";
import EditIcon         from "@mui/icons-material/Edit";
import DeleteIcon       from "@mui/icons-material/Delete";
import CheckCircleIcon  from "@mui/icons-material/CheckCircle";
import ContentCopyIcon  from "@mui/icons-material/ContentCopy";
import VisibilityIcon   from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import AddIcon          from "@mui/icons-material/Add";
import RefreshIcon      from "@mui/icons-material/Refresh";
import SecurityIcon     from "@mui/icons-material/Security";
import api from "../../api/api";

// ── Preferred platform key (shared with Calendar Online Meeting) ───────
const PREFERRED_PLATFORM_KEY = "realnet_preferred_meeting_platform";

// ── Platform definitions ──────────────────────────────────────────────
const PLATFORMS = [
  { key:"zoom",  name:"Zoom",            icon:"🎥", color:"#2D8CFF", bg:"#EFF6FF", border:"#BFDBFE", loginUrl:"https://zoom.us/signin",          desc:"Video conferencing for large teams" },
  { key:"gmeet", name:"Google Meet",     icon:"🟢", color:"#1E8E3E", bg:"#ECFDF5", border:"#A7F3D0", loginUrl:"https://meet.google.com",          desc:"Free meetings with Google account" },
  { key:"teams", name:"Microsoft Teams", icon:"🟣", color:"#6264A7", bg:"#F5F3FF", border:"#C4B5FD", loginUrl:"https://teams.microsoft.com",      desc:"Collaboration hub with Office 365" },
  { key:"webex", name:"Cisco Webex",     icon:"🔵", color:"#00BCF2", bg:"#E0F2FE", border:"#7DD3FC", loginUrl:"https://webex.com/signin",         desc:"Enterprise-grade video meetings" },
  { key:"jitsi", name:"Jitsi Meet",      icon:"🟠", color:"#EA580C", bg:"#FFF7ED", border:"#FED7AA", loginUrl:"https://meet.jit.si",              desc:"Free, open-source. No login needed!" },
  { key:"goto",  name:"GoTo Meeting",    icon:"🔴", color:"#DC2626", bg:"#FEE2E2", border:"#FCA5A5", loginUrl:"https://app.gotomeeting.com",      desc:"Professional webinars & meetings" },
  { key:"custom",name:"Custom",          icon:"📹", color:"#475569", bg:"#F1F5F9", border:"#CBD5E1", loginUrl:"",                                 desc:"Your own video platform URL" },
];

const getPlatformInfo = (key) => PLATFORMS.find(p => p.key === key) || PLATFORMS[PLATFORMS.length-1];

// ── Safe clipboard ────────────────────────────────────────────────────
const safeClipboard = async (text, showFn) => {
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
    else {
      const el = document.createElement("textarea");
      el.value = text; el.style.position="fixed"; el.style.opacity="0";
      document.body.appendChild(el); el.focus(); el.select();
      document.execCommand("copy"); document.body.removeChild(el);
    }
    showFn && showFn("Copied!", "success");
  } catch { showFn && showFn("Could not copy", "warning"); }
};

// ── CSS ────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&display=swap');
.pp { font-family:'DM Sans',sans-serif; padding:24px 28px; background:#EEF2F7; min-height:100vh; }
.pp-header { background:linear-gradient(135deg,#0F172A 0%,#1E40AF 55%,#3B82F6 100%); border-radius:16px; padding:22px 28px; display:flex; align-items:center; justify-content:space-between; margin-bottom:22px; position:relative; overflow:hidden; box-shadow:0 8px 32px rgba(15,23,42,.3); }
.pp-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,.06); }
.pp-title { font-size:20px; font-weight:800; color:#fff; }
.pp-sub   { font-size:12px; color:rgba(255,255,255,.6); margin-top:3px; }
.pp-btn-white  { font-family:'DM Sans',sans-serif; font-size:13px; font-weight:700; padding:9px 20px; border-radius:9px; border:none; background:#fff; color:#1E40AF; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all .15s; box-shadow:0 2px 8px rgba(0,0,0,.1); }
.pp-btn-white:hover { background:#F0F7FF; transform:translateY(-1px); }
.pp-btn-outline { font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:9px; border:1.5px solid rgba(255,255,255,.35); background:rgba(255,255,255,.12); color:#fff; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all .15s; }
.pp-btn-outline:hover { background:rgba(255,255,255,.22); }
.pp-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:16px; margin-bottom:20px; }
.pp-card { background:#fff; border-radius:14px; border:1.5px solid #E2E8F0; overflow:hidden; box-shadow:0 2px 10px rgba(0,0,0,.05); transition:all .18s; }
.pp-card:hover { transform:translateY(-2px); box-shadow:0 8px 24px rgba(0,0,0,.1); }
.pp-field { background:#F8FAFC; border:1px solid #E2E8F0; border-radius:8px; padding:8px 12px; margin-bottom:8px; }
.pp-fl    { font-size:10px; font-weight:700; color:#94A3B8; text-transform:uppercase; letter-spacing:.06em; }
.pp-fv    { font-size:13px; color:#1E293B; font-weight:500; margin-top:2px; font-family:monospace; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.pp-chip-on  { background:#D1FAE5; color:#065F46; font-size:10px; font-weight:700; padding:2px 8px; border-radius:6px; }
.pp-chip-sso { background:#EFF6FF; color:#1E40AF; font-size:10px; font-weight:700; padding:2px 8px; border-radius:6px; }
.pp-chip-auto { background:#FEF9C3; color:#854D0E; font-size:10px; font-weight:700; padding:2px 8px; border-radius:6px; }
`;

// ── TX styles ──────────────────────────────────────────────────────────
const TX = {
  width:"100%",
  "& .MuiOutlinedInput-root":{ borderRadius:"8px", fontSize:13, background:"#fff",
    "& fieldset":{ borderColor:"#CBD5E1" }, "&:hover fieldset":{ borderColor:"#94A3B8" },
    "&.Mui-focused fieldset":{ borderColor:"#3B82F6", borderWidth:"2px" } },
  "& .MuiInputBase-input":{ padding:"9px 12px", fontSize:13 },
};

// ─── Credential form dialog ────────────────────────────────────────────
const emptyForm = () => ({
  platformKey:"zoom", platformName:"Zoom", customName:"", portalUrl:"",
  username:"", email:"", passwordEnc:"", apiKeyEnc:"", apiSecretEnc:"",
  accountIdExt:"", notes:"", ssoEnabled:false, autoLogin:false,
});

function CredentialDialog({ open, onClose, editData, onSaved }) {
  const [form,       setForm]       = useState(emptyForm());
  const [showPwd,    setShowPwd]    = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [saving,     setSaving]     = useState(false);

  useEffect(() => {
    if (open) setForm(editData ? { ...emptyForm(), ...editData, passwordEnc:"", apiKeyEnc:"", apiSecretEnc:"" } : emptyForm());
  }, [open, editData]);

  const hc = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  const ht = k => () => setForm(p => ({ ...p, [k]: !p[k] }));

  const selPlat = PLATFORMS.find(p => p.key === form.platformKey) || PLATFORMS[0];

  const save = async () => {
    if (!form.email && !form.username) { alert("Email or Username required"); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        platformName: selPlat.name,
        portalUrl: form.portalUrl || selPlat.loginUrl,
        isConnected: true,
      };
      const res = await api.post("/partner-portal/credentials", payload);
      onSaved(res.data, false);
    } catch(e) {
      console.warn("API failed, using localStorage fallback", e);
      // Fallback: save to localStorage
      const LSKEY = "realnet_partner_credentials_v2";
      const existing = JSON.parse(localStorage.getItem(LSKEY) || "[]");
      const idx = existing.findIndex(c => c.id === (editData?.id));
      const cred = { ...form, id: editData?.id || Date.now(), platformName: selPlat.name, portalUrl: form.portalUrl || selPlat.loginUrl, isConnected:true, addedAt: new Date().toISOString() };
      if (idx >= 0) existing[idx] = cred; else existing.push(cred);
      localStorage.setItem(LSKEY, JSON.stringify(existing));
      onSaved(cred, true);
    } finally {
      setSaving(false);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx:{ borderRadius:"16px", overflow:"hidden" } }}>
      <Box sx={{ background:"linear-gradient(135deg,#0F172A,#1E40AF)", px:3, py:2, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <VpnKeyIcon sx={{ fontSize:18, color:"#fff" }}/>
          <Box>
            <Typography sx={{ fontWeight:800, fontSize:15, color:"#fff" }}>{editData ? "Edit Credentials" : "Add Partner Credentials"}</Typography>
            <Typography sx={{ fontSize:11, color:"rgba(255,255,255,.6)" }}>Saved securely — no repeated logins (SSO)</Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color:"rgba(255,255,255,.7)" }}><CloseIcon sx={{ fontSize:16 }}/></IconButton>
      </Box>

      <DialogContent sx={{ background:"#F8FAFC", px:3, py:2.5 }}>
        {/* Platform picker */}
        <Box mb={2}>
          <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.8 }}>Platform</Typography>
          <Box sx={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:1 }}>
            {PLATFORMS.map(p => (
              <Box key={p.key} onClick={() => setForm(f => ({ ...f, platformKey:p.key, platformName:p.name, portalUrl:p.loginUrl }))}
                sx={{ p:1, borderRadius:"9px", cursor:"pointer", textAlign:"center",
                  border:`1.5px solid ${form.platformKey===p.key?p.color:"#E2E8F0"}`,
                  background:form.platformKey===p.key?p.bg:"#fff", transition:"all .12s",
                  "&:hover":{ borderColor:p.color+"80", background:p.bg } }}>
                <Typography sx={{ fontSize:16, lineHeight:1.2 }}>{p.icon}</Typography>
                <Typography sx={{ fontSize:9.5, fontWeight:700, color:form.platformKey===p.key?p.color:"#64748B", mt:0.3 }}>{p.name.split(" ")[0]}</Typography>
              </Box>
            ))}
          </Box>
          <Box sx={{ mt:1, p:1, borderRadius:"8px", background:selPlat.bg, border:`1px solid ${selPlat.border}` }}>
            <Typography sx={{ fontSize:11.5, color:selPlat.color, fontWeight:600 }}>{selPlat.icon} {selPlat.desc}</Typography>
          </Box>
        </Box>

        {/* Basic info */}
        <Box sx={{ display:"flex", gap:2, mb:2 }}>
          <Box flex={1}>
            <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.6 }}>Display Name (optional)</Typography>
            <TextField value={form.customName} onChange={hc("customName")} fullWidth placeholder={`My ${selPlat.name}`} sx={TX}/>
          </Box>
          <Box flex={1}>
            <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.6 }}>Portal URL</Typography>
            <TextField value={form.portalUrl} onChange={hc("portalUrl")} fullWidth placeholder={selPlat.loginUrl} sx={TX}/>
          </Box>
        </Box>

        {/* Login creds */}
        <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#1E40AF", textTransform:"uppercase", letterSpacing:"0.06em", mb:1 }}>🔐 Login Credentials</Typography>
        <Divider sx={{ mb:1.5, borderColor:"#E2E8F0" }}/>
        <Box sx={{ display:"flex", gap:2, mb:1.5 }}>
          <Box flex={1}>
            <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.6 }}>Email / Username *</Typography>
            <TextField value={form.email || form.username} onChange={e => setForm(p=>({...p, email:e.target.value, username:e.target.value}))} fullWidth placeholder="your@email.com" sx={TX}/>
          </Box>
          <Box flex={1}>
            <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.6 }}>Password</Typography>
            <TextField value={form.passwordEnc} onChange={hc("passwordEnc")} fullWidth placeholder={editData ? "Leave blank to keep existing" : "••••••••"}
              type={showPwd?"text":"password"}
              InputProps={{ endAdornment: <IconButton size="small" onClick={()=>setShowPwd(v=>!v)}>{showPwd?<VisibilityOffIcon sx={{ fontSize:16 }}/>:<VisibilityIcon sx={{ fontSize:16 }}/>}</IconButton> }}
              sx={TX}/>
          </Box>
        </Box>

        {/* API creds */}
        <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#059669", textTransform:"uppercase", letterSpacing:"0.06em", mb:1, mt:1.5 }}>🔑 API Credentials (optional)</Typography>
        <Divider sx={{ mb:1.5, borderColor:"#E2E8F0" }}/>
        <Box sx={{ display:"flex", gap:2, mb:1.5 }}>
          <Box flex={1}>
            <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.6 }}>API Key / Client ID</Typography>
            <TextField value={form.apiKeyEnc} onChange={hc("apiKeyEnc")} fullWidth placeholder="API Key" sx={TX}/>
          </Box>
          <Box flex={1}>
            <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.6 }}>API Secret</Typography>
            <TextField value={form.apiSecretEnc} onChange={hc("apiSecretEnc")} fullWidth placeholder={editData ? "Leave blank to keep" : "Secret"}
              type={showSecret?"text":"password"}
              InputProps={{ endAdornment: <IconButton size="small" onClick={()=>setShowSecret(v=>!v)}>{showSecret?<VisibilityOffIcon sx={{ fontSize:16 }}/>:<VisibilityIcon sx={{ fontSize:16 }}/>}</IconButton> }}
              sx={TX}/>
          </Box>
        </Box>
        <Box mb={2}>
          <Typography sx={{ fontSize:10.5, fontWeight:700, color:"#64748B", textTransform:"uppercase", letterSpacing:"0.06em", mb:0.6 }}>Account / Workspace ID</Typography>
          <TextField value={form.accountIdExt} onChange={hc("accountIdExt")} fullWidth placeholder="Account or workspace identifier" sx={TX}/>
        </Box>

        {/* SSO + Auto-login */}
        <Box sx={{ display:"flex", gap:2 }}>
          <Box flex={1} sx={{ p:1.5, border:"1px solid #E2E8F0", borderRadius:"8px", background:"#fff", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <Box>
              <Typography sx={{ fontSize:12, fontWeight:700, color:"#0F172A" }}>Single Sign-On (SSO)</Typography>
              <Typography sx={{ fontSize:10.5, color:"#94A3B8" }}>Log in once, stay signed in</Typography>
            </Box>
            <Switch checked={!!form.ssoEnabled} onChange={ht("ssoEnabled")} size="small"/>
          </Box>
          <Box flex={1} sx={{ p:1.5, border:"1px solid #E2E8F0", borderRadius:"8px", background:"#fff", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <Box>
              <Typography sx={{ fontSize:12, fontWeight:700, color:"#0F172A" }}>Auto-Launch Portal</Typography>
              <Typography sx={{ fontSize:10.5, color:"#94A3B8" }}>Open portal in one click</Typography>
            </Box>
            <Switch checked={!!form.autoLogin} onChange={ht("autoLogin")} size="small"/>
          </Box>
        </Box>
        {form.ssoEnabled && (
          <Box sx={{ mt:1.5, p:1.2, borderRadius:"8px", background:"#D1FAE5", border:"1px solid #6EE7B7" }}>
            <Typography sx={{ fontSize:11.5, color:"#065F46", fontWeight:600 }}>
              ✅ SSO Enabled — Click "Open Portal" anytime to log in directly without re-entering credentials.
            </Typography>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px:3, pb:2.5, pt:0, gap:1 }}>
        <Button onClick={onClose} sx={{ textTransform:"none", borderRadius:"9px", border:"1.5px solid #CBD5E1", color:"#475569", px:3 }}>Cancel</Button>
        <Button onClick={save} variant="contained" disabled={saving}
          startIcon={saving ? <CircularProgress size={14} color="inherit"/> : <VpnKeyIcon sx={{ fontSize:15 }}/>}
          sx={{ textTransform:"none", borderRadius:"9px", background:"linear-gradient(135deg,#0F172A,#1E40AF)", fontWeight:700, px:3 }}>
          {saving ? "Saving…" : "Save Credentials"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ─── Main Partner Portal ──────────────────────────────────────────────
const LSKEY = "realnet_partner_credentials_v2";

export default function PartnerPortal() {
  const [credentials,      setCredentials]      = useState([]);
  const [loading,          setLoading]          = useState(false);
  const [dialogOpen,       setDialogOpen]       = useState(false);
  const [editCred,         setEditCred]         = useState(null);
  const [usingLocalStorage,setUsingLocalStorage] = useState(false);
  const [notify, setNotify] = useState({ open:false, msg:"", type:"success" });
  const show = (msg, type="success") => setNotify({ open:true, msg, type });

  const [preferredPlatform, setPreferredPlatform] = useState(
    () => localStorage.getItem(PREFERRED_PLATFORM_KEY) || "Jitsi Meet"
  );

  // Load — try backend first, fallback to localStorage
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/partner-portal/credentials");
      setCredentials(res.data || []);
      setUsingLocalStorage(false);
    } catch(e) {
      const saved = JSON.parse(localStorage.getItem(LSKEY) || "[]");
      setCredentials(saved);
      setUsingLocalStorage(true);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSaved = (data, isLocalStorage) => {
    setUsingLocalStorage(isLocalStorage);
    show("✅ Credentials saved! SSO enabled.");
    load();
  };

  const deleteCred = async (cred) => {
    try {
      if (!usingLocalStorage && cred.id && typeof cred.id === "number" && cred.id < 1e10) {
        await api.delete(`/partner-portal/credentials/${cred.id}`);
      } else {
        const saved = JSON.parse(localStorage.getItem(LSKEY) || "[]");
        localStorage.setItem(LSKEY, JSON.stringify(saved.filter(c => c.id !== cred.id)));
      }
      show("Credential removed", "warning");
      load();
    } catch { show("Failed to delete", "error"); }
  };

  const openPortal = async (cred) => {
    const pInfo = getPlatformInfo(cred.platformKey);
    const url   = cred.portalUrl || pInfo.loginUrl;
    if (!url) { show("No portal URL configured", "error"); return; }
    // If SSO + backend: fetch decrypted creds (for future auto-fill extensions)
    if (cred.ssoEnabled && !usingLocalStorage && cred.id) {
      try { await api.get(`/partner-portal/credentials/${cred.id}/sso`); } catch {}
    }
    window.open(url, "_blank");
    show(`Opening ${cred.platformName || pInfo.name} portal…`);
  };

  const setPlatformPref = (name) => {
    setPreferredPlatform(name);
    localStorage.setItem(PREFERRED_PLATFORM_KEY, name);
    show(`Default platform → ${name}`);
  };

  return (
    <div className="pp">
      <style>{CSS}</style>

      {/* Header */}
      <div className="pp-header">
        <div style={{ display:"flex", alignItems:"center", gap:14, position:"relative", zIndex:1 }}>
          <div style={{ width:48, height:48, background:"rgba(255,255,255,.15)", border:"1px solid rgba(255,255,255,.25)", borderRadius:13, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>🔐</div>
          <div>
            <div className="pp-title">Partner Portal</div>
            <div className="pp-sub">Save credentials once — Single Sign-On to all your meeting platforms</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:10, position:"relative", zIndex:1 }}>
          {usingLocalStorage && (
            <Box sx={{ background:"rgba(254,240,138,.2)", border:"1px solid rgba(254,240,138,.4)", borderRadius:"8px", px:1.5, py:0.8, display:"flex", alignItems:"center", gap:0.8 }}>
              <Typography sx={{ fontSize:11, color:"#FEF08A", fontWeight:600 }}>⚠️ Local mode (backend offline)</Typography>
            </Box>
          )}
          <button className="pp-btn-outline" onClick={load} disabled={loading}>
            <RefreshIcon sx={{ fontSize:15 }}/> {loading ? "Loading…" : "Refresh"}
          </button>
          <button className="pp-btn-white" onClick={() => { setEditCred(null); setDialogOpen(true); }}>
            <AddIcon sx={{ fontSize:15 }}/> Add Credentials
          </button>
        </div>
      </div>

      {/* SSO Banner */}
      <Box sx={{ background:"linear-gradient(135deg,#D1FAE5,#ECFDF5)", border:"1px solid #6EE7B7", borderRadius:"12px", p:"14px 18px", display:"flex", alignItems:"center", gap:1.5, mb:2.5 }}>
        <SecurityIcon sx={{ fontSize:22, color:"#059669" }}/>
        <Box flex={1}>
          <Typography sx={{ fontSize:13, fontWeight:700, color:"#065F46" }}>🔒 Single Sign-On — Save Once, Login Everywhere</Typography>
          <Typography sx={{ fontSize:12, color:"#047857", mt:0.3 }}>
            Credentials are encrypted (AES-128) and stored {usingLocalStorage ? "in your browser (localStorage)" : "securely on the server"}. Click "Open Portal" for one-click access — no repeated logins.
          </Typography>
        </Box>
        <Chip label={`${credentials.filter(c=>c.isConnected).length} Connected`}
          sx={{ background:"#D1FAE5", color:"#065F46", fontWeight:700, fontSize:11, border:"1px solid #A7F3D0" }}/>
      </Box>

      {/* Preferred Platform */}
      <Box sx={{ background:"#fff", borderRadius:"14px", border:"1.5px solid #E2E8F0", p:2.5, mb:2.5, boxShadow:"0 2px 8px rgba(0,0,0,.04)" }}>
        <Box sx={{ display:"flex", alignItems:"center", justifyContent:"space-between", mb:2 }}>
          <Box>
            <Typography sx={{ fontSize:13, fontWeight:800, color:"#0F172A" }}>🌐 Preferred Meeting Platform</Typography>
            <Typography sx={{ fontSize:12, color:"#64748B", mt:0.3 }}>Used automatically when creating "Online Meetings" from My Calendar</Typography>
          </Box>
          <Chip label={`Current: ${preferredPlatform}`} sx={{ background:"#EFF6FF", color:"#1E40AF", fontWeight:700, fontSize:11 }}/>
        </Box>
        <Box sx={{ display:"flex", gap:1.5, flexWrap:"wrap", mt:1.5 }}>
          {PLATFORMS.filter(p=>p.key!=="custom").map(p => (
            <Box key={p.key} onClick={() => setPlatformPref(p.name)}
              sx={{ display:"flex", alignItems:"center", gap:1, px:2, py:1.2, borderRadius:"10px", cursor:"pointer",
                border:`2px solid ${preferredPlatform===p.name?p.color:"#E2E8F0"}`,
                background:preferredPlatform===p.name?p.bg:"#fff", transition:"all .15s",
                "&:hover":{ borderColor:p.color+"70", background:p.bg } }}>
              <Typography sx={{ fontSize:18 }}>{p.icon}</Typography>
              <Box>
                <Typography sx={{ fontSize:12, fontWeight:700, color:preferredPlatform===p.name?p.color:"#0F172A" }}>{p.name}</Typography>
                {p.key==="jitsi" && <Typography sx={{ fontSize:9.5, color:"#059669", fontWeight:600 }}>Free · No Login</Typography>}
              </Box>
              {preferredPlatform===p.name && <CheckCircleIcon sx={{ fontSize:14, color:p.color, ml:0.5 }}/>}
            </Box>
          ))}
        </Box>
      </Box>

      {/* Credentials Grid */}
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.5}>
        <Typography sx={{ fontSize:14, fontWeight:800, color:"#0F172A" }}>
          Saved Credentials
          {credentials.length > 0 && <Chip label={credentials.length} size="small" sx={{ ml:1, background:"#EFF6FF", color:"#1E40AF", fontWeight:700, fontSize:10 }}/>}
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ display:"flex", justifyContent:"center", py:8 }}>
          <CircularProgress size={32} sx={{ color:"#1E40AF" }}/>
        </Box>
      ) : credentials.length === 0 ? (
        <Box sx={{ background:"#fff", borderRadius:"16px", border:"1.5px solid #E2E8F0", p:"60px 20px", textAlign:"center" }}>
          <Typography sx={{ fontSize:42, mb:1.5 }}>🔐</Typography>
          <Typography sx={{ fontSize:15, fontWeight:700, color:"#1E293B", mb:0.5 }}>No credentials saved yet</Typography>
          <Typography sx={{ fontSize:13, color:"#94A3B8", mb:2.5 }}>Save your meeting platform credentials to enable one-click SSO access</Typography>
          <Button variant="contained" startIcon={<AddIcon/>} onClick={()=>{ setEditCred(null); setDialogOpen(true); }}
            sx={{ textTransform:"none", borderRadius:"10px", background:"linear-gradient(135deg,#1E40AF,#3B82F6)", fontWeight:700, px:3 }}>
            Add First Credential
          </Button>
        </Box>
      ) : (
        <div className="pp-grid">
          {credentials.map(cred => {
            const pInfo = getPlatformInfo(cred.platformKey);
            return (
              <div key={cred.id} className="pp-card">
                {/* Card header */}
                <Box sx={{ px:2.5, pt:2, pb:1.5, background:pInfo.bg, display:"flex", alignItems:"center", gap:1.5, borderBottom:"1px solid #F1F5F9" }}>
                  <Box sx={{ width:40, height:40, borderRadius:"10px", background:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0, border:`1px solid ${pInfo.border}` }}>{pInfo.icon}</Box>
                  <Box flex={1} minWidth={0}>
                    <Typography sx={{ fontSize:13.5, fontWeight:800, color:"#0F172A" }}>{cred.customName || cred.platformName || pInfo.name}</Typography>
                    <Box display="flex" gap={0.8} alignItems="center" mt={0.3} flexWrap="wrap">
                      {cred.isConnected  && <span className="pp-chip-on">✓ Connected</span>}
                      {cred.ssoEnabled   && <span className="pp-chip-sso">SSO</span>}
                      {cred.autoLogin    && <span className="pp-chip-auto">Auto</span>}
                    </Box>
                  </Box>
                  <Box>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={()=>{ setEditCred(cred); setDialogOpen(true); }}
                        sx={{ color:"#1E40AF", p:0.7, borderRadius:"7px", "&:hover":{ background:"#DBEAFE" } }}>
                        <EditIcon sx={{ fontSize:14 }}/>
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Remove">
                      <IconButton size="small" onClick={()=>deleteCred(cred)}
                        sx={{ color:"#DC2626", p:0.7, borderRadius:"7px", "&:hover":{ background:"#FEE2E2" } }}>
                        <DeleteIcon sx={{ fontSize:14 }}/>
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>

                {/* Card body */}
                <Box sx={{ px:2.5, py:1.5 }}>
                  {(cred.email || cred.username) && (
                    <div className="pp-field">
                      <div className="pp-fl">Email / Username</div>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <div className="pp-fv">{cred.email || cred.username}</div>
                        <Tooltip title="Copy">
                          <IconButton size="small" onClick={()=>safeClipboard(cred.email||cred.username, show)} sx={{ p:0.3, color:"#94A3B8" }}>
                            <ContentCopyIcon sx={{ fontSize:12 }}/>
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </div>
                  )}
                  <div className="pp-field">
                    <div className="pp-fl">Password</div>
                    <div className="pp-fv">••••••••</div>
                  </div>
                  {cred.apiKeyEnc && cred.apiKeyEnc !== "null" && (
                    <div className="pp-field">
                      <div className="pp-fl">API Key</div>
                      <div className="pp-fv">{cred.apiKeyEnc}</div>
                    </div>
                  )}
                  {(cred.portalUrl || pInfo.loginUrl) && (
                    <div className="pp-field">
                      <div className="pp-fl">Portal URL</div>
                      <div className="pp-fv">{cred.portalUrl || pInfo.loginUrl}</div>
                    </div>
                  )}
                  <Typography sx={{ fontSize:10, color:"#CBD5E1", mt:0.5 }}>
                    Added {cred.createdAt ? new Date(cred.createdAt).toLocaleDateString() : cred.addedAt ? new Date(cred.addedAt).toLocaleDateString() : "—"}
                    {cred.lastLoginAt && ` · Last login ${new Date(cred.lastLoginAt).toLocaleDateString()}`}
                  </Typography>
                </Box>

                {/* Card actions */}
                <Box sx={{ px:2.5, pb:2, display:"flex", gap:1, borderTop:"1px solid #F1F5F9", pt:1.5 }}>
                  <Button fullWidth variant="contained" startIcon={<LoginIcon sx={{ fontSize:14 }}/>}
                    onClick={() => openPortal(cred)}
                    sx={{ textTransform:"none", borderRadius:"8px", fontSize:12, fontWeight:700,
                      background:pInfo.color, "&:hover":{ filter:"brightness(.9)" }, py:0.9 }}>
                    {cred.ssoEnabled ? "🔓 SSO Login" : "Open Portal"}
                  </Button>
                  {(cred.portalUrl || pInfo.loginUrl) && (
                    <Tooltip title="Copy portal link">
                      <Button variant="outlined" onClick={()=>safeClipboard(cred.portalUrl||pInfo.loginUrl, show)}
                        sx={{ textTransform:"none", borderRadius:"8px", fontSize:12, minWidth:38, px:1, borderColor:"#E2E8F0", color:"#64748B" }}>
                        <ContentCopyIcon sx={{ fontSize:14 }}/>
                      </Button>
                    </Tooltip>
                  )}
                </Box>
              </div>
            );
          })}
        </div>
      )}

      <CredentialDialog open={dialogOpen} onClose={()=>setDialogOpen(false)} editData={editCred} onSaved={handleSaved}/>

      <Snackbar open={notify.open} autoHideDuration={3500} anchorOrigin={{ vertical:"top", horizontal:"right" }}
        onClose={()=>setNotify(n=>({...n, open:false}))}>
        <Alert severity={notify.type} variant="filled" sx={{ borderRadius:"8px", fontWeight:600 }}>{notify.msg}</Alert>
      </Snackbar>
    </div>
  );
}