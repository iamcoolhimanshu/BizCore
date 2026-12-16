import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useNavigation } from "../context/NavigationContext";
import {
    Box, Menu, MenuItem,
    Typography, Tooltip, IconButton, Chip,
    TextField, Button, FormControl, Select, Dialog, DialogTitle,
    DialogContent, DialogActions, Table, TableHead, TableBody,
    TableRow, TableCell, Switch, Snackbar, Alert,
    InputAdornment, Autocomplete, CircularProgress,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PersonIcon from "@mui/icons-material/Person";
import SettingsIcon from "@mui/icons-material/Settings";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import BusinessIcon from "@mui/icons-material/Business";
import SecurityIcon from "@mui/icons-material/Security";
import DomainIcon from "@mui/icons-material/Domain";
import GroupsIcon from "@mui/icons-material/Groups";
import CurrencyExchangeIcon from "@mui/icons-material/CurrencyExchange";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LanguageIcon from "@mui/icons-material/Language";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import WorkIcon from "@mui/icons-material/Work";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ScheduleIcon from "@mui/icons-material/Schedule";
import ContactsIcon from "@mui/icons-material/Contacts";
import CampaignIcon from "@mui/icons-material/Campaign";
import DescriptionIcon from "@mui/icons-material/Description";
import CallIcon from "@mui/icons-material/Call";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DomainAddIcon from "@mui/icons-material/DomainAdd";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import BlockIcon from "@mui/icons-material/Block";
import TaskAltIcon from "@mui/icons-material/TaskAlt";
import EventIcon from "@mui/icons-material/Event";
import StoreIcon from "@mui/icons-material/Store";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import HubIcon from "@mui/icons-material/Hub";
import WebhookIcon from "@mui/icons-material/Webhook";
import TagIcon from "@mui/icons-material/Tag";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import PublicIcon from "@mui/icons-material/Public";
import SettingsSuggestIcon from "@mui/icons-material/SettingsSuggest";
import RefreshIcon from "@mui/icons-material/Refresh";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import VideoCallIcon from "@mui/icons-material/VideoCall";
import StorageIcon from "@mui/icons-material/Storage";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { BizCoreMark } from "./BizCoreLogo";
import API from "../api/api";
import {
    getDropdownValues,
    getCountries,
    getStatesByCountry,
    getCitiesByState,
} from "../data/dropdownService";
import { getAuthItem, setAuthItem, isAdminOrSuperAdmin, isRisUser } from "../auth/authUtils";
import { useMenuAccess } from "../context/MenuAccessContext";
import MfgTypeMasterModal from "../pages/mfgtype/MfgTypeMasterModal";
import timezoneService from "../timezone/services/timezoneService";
import {
    getCommonTimeZones,
    getOffsetLabel,
    loadPreferenceFromStorage,
    savePreferenceToStorage,
    resolvePreference,
    notifyPreferenceChanged,
} from "../timezone/utils/timezoneUtils";

// ─── Partner Portal storage key ───────────────────────────────────────────
const PARTNER_STORAGE_KEY = "realnet_partner_credentials";
const PREFERRED_PLATFORM_KEY = "realnet_preferred_meeting_platform";

// ─── Employee photo URL helper ────────────────────────────────────────────
const empPhotoUrl = (url) => {
    if (!url) return null;
    return url.startsWith("http") ? url : `${API.defaults.baseURL}${url}`;
};

// ─── Safe clipboard helper ───────────────────────────────────────────────
const safeClipboard = async (text) => {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            const el = document.createElement("textarea");
            el.value = text; el.style.position = "fixed"; el.style.opacity = "0";
            document.body.appendChild(el); el.focus(); el.select();
            document.execCommand("copy"); document.body.removeChild(el);
        }
        return true;
    } catch { return false; }
};

// ─── Shared helpers ───────────────────────────────────────────────────────────
export const getFromStorage = (key, fallback = "") => getAuthItem(key) || (typeof localStorage !== "undefined" ? localStorage.getItem(key) : "") || fallback;

// ─── NEUMORPHIC DESIGN TOKENS (shared across Quick Create, Schedule, Profile, Org) ──
const NEU_BG = "#EBF0F7";
const NEU_SURFACE = "#E5ECF5";
const NEU_RAISED = "8px 8px 18px #C9D4E4, -8px -8px 18px #FFFFFF";
const NEU_RAISED_SM = "4px 4px 10px #C9D4E4, -4px -4px 10px #FFFFFF";
const NEU_INSET = "inset 3px 3px 7px #CBD6E6, inset -3px -3px 7px #FFFFFF";
const NEU_INSET_SM = "inset 2px 2px 5px #CBD6E6, inset -2px -2px 5px #FFFFFF";

const H = "42px", R = "13px", BC = "rgba(255,255,255,0.72)", BCH = "#94A3B8", BCF = "#4F46E5";
const FS = "13px", TC = "#0F172A", PLC = "#64748B";

const TX = {
    width: "100%",
    "& .MuiOutlinedInput-root": {
        height: H, borderRadius: R, background: NEU_SURFACE, fontSize: FS,
        boxShadow: NEU_INSET,
        transition: "all 0.2s ease",
        "& fieldset": { borderColor: BC, borderWidth: "1px" },
        "&:hover fieldset": { borderColor: BCH },
        "&.Mui-focused fieldset": { borderColor: BCF, borderWidth: "1.5px" },
        "&.Mui-focused": { boxShadow: `${NEU_INSET}, 0 0 0 3px rgba(79,70,229,0.12)` },
    },
    "& .MuiInputBase-input": {
        height: H, padding: "0 13px", boxSizing: "border-box",
        fontSize: FS, fontWeight: 500, color: TC,
        "&::placeholder": { color: PLC, opacity: 1 },
    },
};

const TX_MULTI = {
    width: "100%",
    "& .MuiOutlinedInput-root": {
        height: "auto", borderRadius: R, background: NEU_SURFACE, fontSize: FS,
        boxShadow: NEU_INSET,
        transition: "all 0.2s ease",
        "& fieldset": { borderColor: BC, borderWidth: "1px" },
        "&:hover fieldset": { borderColor: BCH },
        "&.Mui-focused fieldset": { borderColor: BCF, borderWidth: "1.5px" },
        "&.Mui-focused": { boxShadow: `${NEU_INSET}, 0 0 0 3px rgba(79,70,229,0.12)` },
    },
    "& .MuiInputBase-input": {
        height: "auto", padding: "2px 0", boxSizing: "border-box",
        fontSize: FS, fontWeight: 500, color: TC,
        "&::placeholder": { color: PLC, opacity: 1 },
    },
};

const TX_DATE = { ...TX, "& .MuiInputBase-input": { ...TX["& .MuiInputBase-input"], padding: "0 13px" } };

const SEL_ROOT = {
    width: "100%", height: H, borderRadius: R, background: NEU_SURFACE, fontSize: FS,
    boxShadow: NEU_INSET,
    transition: "all 0.2s ease",
    "& .MuiOutlinedInput-notchedOutline": { borderColor: BC, borderWidth: "1px" },
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: BCH },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: BCF, borderWidth: "1.5px" },
    "&.Mui-focused": { boxShadow: `${NEU_INSET}, 0 0 0 3px rgba(79,70,229,0.12)` },
    "& .MuiSelect-select": {
        height: `${H} !important`, minHeight: "unset !important",
        padding: "0 13px !important", display: "flex", alignItems: "center",
        boxSizing: "border-box", fontSize: FS, fontWeight: 600, color: TC,
    },
    "& .MuiSelect-icon": { color: "#475569", right: 10 },
};

const FC_WRAP = { width: "100%", height: H, "& .MuiInputBase-root": { height: H } };

const MP = {
    style: { zIndex: 2500 },
    PaperProps: {
        sx: {
            borderRadius: "16px",
            background: NEU_BG,
            boxShadow: "0 18px 42px rgba(15,23,42,0.22), inset 0 1px 0 rgba(255,255,255,0.85)",
            border: "1.5px solid rgba(255,255,255,0.85)",
            mt: 0.75,
            maxHeight: 280,
            "& .MuiMenuItem-root": {
                fontSize: FS, fontWeight: 500, color: TC, px: 1.75, py: 0.95, mx: 0.65, my: 0.25,
                borderRadius: "10px", transition: "all 0.14s",
                "&:hover": { background: NEU_BG, boxShadow: NEU_RAISED_SM, color: "#4F46E5" },
                "&.Mui-selected": { background: NEU_SURFACE, boxShadow: NEU_INSET_SM, color: "#4338CA", fontWeight: 800 },
            },
        },
    },
    MenuListProps: { sx: { p: 0.6 } },
};

const AX = {
    "& .MuiOutlinedInput-root": {
        minHeight: H, borderRadius: R, background: NEU_SURFACE, fontSize: FS,
        boxShadow: NEU_INSET, paddingTop: "2px !important", paddingBottom: "2px !important",
        paddingLeft: "8px !important", transition: "all 0.2s ease",
        "& fieldset": { borderColor: BC, borderWidth: "1px" },
        "&:hover fieldset": { borderColor: BCH },
        "&.Mui-focused fieldset": { borderColor: BCF, borderWidth: "1.5px" },
        "&.Mui-focused": { boxShadow: `${NEU_INSET}, 0 0 0 3px rgba(79,70,229,0.12)` },
    },
    "& .MuiInputBase-input": {
        fontSize: FS, fontWeight: 600, color: TC,
        "&::placeholder": { color: PLC, opacity: 1 },
    },
};

const APaper = {
    sx: {
        borderRadius: "16px",
        background: NEU_BG,
        boxShadow: "0 18px 42px rgba(15,23,42,0.22), inset 0 1px 0 rgba(255,255,255,0.85)",
        border: "1.5px solid rgba(255,255,255,0.85)",
        mt: 0.75,
        p: 0.5,
        "& .MuiAutocomplete-option": {
            fontSize: FS, fontWeight: 500, color: TC, px: 1.75, py: 0.95,
            borderRadius: "10px", mx: 0.25, my: 0.15, transition: "all 0.14s",
            "&:hover": { background: NEU_BG, boxShadow: NEU_RAISED_SM, color: "#4F46E5" },
            "&[aria-selected='true']": { background: NEU_SURFACE, boxShadow: NEU_INSET_SM, color: "#4338CA", fontWeight: 800 },
        },
    },
};

const ROW = { display: "flex", gap: "14px", width: "100%", mb: 1.85, flexWrap: { xs: "wrap", sm: "nowrap" } };
const COL = { flex: "1 1 0%", minWidth: 0 };

const SL = ({ c = "#4F46E5", children }) => (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5, mt: 0.5 }}>
        <Box sx={{ width: 8, height: 8, borderRadius: "50%", background: c, boxShadow: `0 0 0 3px ${c}24` }} />
        <Typography sx={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: c }}>{children}</Typography>
        <Box sx={{ flex: 1, height: "1px", background: "linear-gradient(90deg, rgba(148,163,184,0.35), transparent)" }} />
    </Box>
);
const Lbl = ({ children, req }) => (
    <Typography component="label" sx={{ fontSize: "10.5px", fontWeight: 800, color: "#475569", letterSpacing: "0.06em", textTransform: "uppercase", mb: "6px", display: "block" }}>
        {children}{req && <span style={{ color: "#EF4444", marginLeft: 3 }}>*</span>}
    </Typography>
);
const FF = ({ label, req, children }) => (
    <Box sx={{ display: "flex", flexDirection: "column", width: "100%", minWidth: 0 }}>
        <Lbl req={req}>{label}</Lbl>
        {children}
    </Box>
);

// Shared JSON-driven Searchable / FreeSolo Neumorphic Dropdown Helper
function NeuCombo({ value, onChange, options = [], placeholder = "Select option", freeSolo = true, getOptionLabel }) {
    const labelOf = getOptionLabel || ((o) => (typeof o === "string" ? o : (o?.label || o?.value || "")));
    const matchedObj = typeof options[0] === "object"
        ? (options.find((o) => String(o.value) === String(value) || String(o.label) === String(value)) || (value ? value : null))
        : (value || null);
    return (
        <Autocomplete
            freeSolo={freeSolo}
            forcePopupIcon
            options={options}
            value={matchedObj}
            inputValue={typeof matchedObj === "object" && matchedObj !== null ? labelOf(matchedObj) : (value || "")}
            getOptionLabel={labelOf}
            isOptionEqualToValue={(opt, val) => labelOf(opt) === labelOf(val)}
            onChange={(_, newVal) => onChange(typeof newVal === "object" && newVal !== null ? (newVal.value ?? newVal.label ?? "") : (newVal || ""))}
            onInputChange={(_, newInput, reason) => { if (freeSolo && reason === "input") onChange(newInput); }}
            sx={AX}
            slotProps={{ paper: APaper, popper: { style: { zIndex: 2500 } } }}
            renderInput={(params) => <TextField {...params} size="small" placeholder={placeholder} />}
        />
    );
}

const inputSx = {
    "& .MuiOutlinedInput-root": {
        borderRadius: "8px", fontSize: "13px",
        "& fieldset": { borderColor: "#E2E8F0" },
        "&:hover fieldset": { borderColor: "#94A3B8" },
        "&.Mui-focused fieldset": { borderColor: "#3B82F6", borderWidth: "2px" },
        "& input": { padding: "8px 12px", fontSize: "13px" },
    },
};

// Same look as inputSx, but for MUI Select (which renders its value in
// .MuiSelect-select rather than an <input>) so Role/Level/Report To dropdowns
// match the plain text fields exactly — same font size/weight/color/padding.
const selectSx = {
    borderRadius: "8px", fontSize: "13px", color: "#1E293B",
    "& fieldset": { borderColor: "#E2E8F0" },
    "&:hover fieldset": { borderColor: "#94A3B8" },
    "&.Mui-focused fieldset": { borderColor: "#3B82F6", borderWidth: "2px" },
    "& .MuiSelect-select": { padding: "8px 12px", fontSize: "13px", fontWeight: 400, fontStyle: "normal", color: "#1E293B" },
};

// ─── EditDialog (generic) ─────────────────────────────────────────────────────
function EditDialog({ open, title, fields, data, onSave, onClose }) {
    const [form, setForm] = useState({});
    useEffect(() => { if (open && data) setForm({ ...data }); }, [open, data]);
    if (!open) return null;
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth disablePortal={false} keepMounted={false} sx={{ zIndex: 2000 }} PaperProps={{ sx: { borderRadius: "16px", overflow: "hidden", zIndex: 2000 } }}>
            <DialogTitle sx={{ background: "linear-gradient(135deg,#0F172A,#1E40AF)", color: "#fff", py: 2, px: 3, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <Typography sx={{ fontWeight: 800, fontSize: 16 }}>{title}</Typography>
                <IconButton onClick={onClose} sx={{ color: "rgba(255,255,255,0.7)", "&:hover": { color: "#fff" } }}><CloseIcon /></IconButton>
            </DialogTitle>
            <DialogContent sx={{ p: 3, mt: 1 }}>
                <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                    {fields.map(f => (
                        <Box key={f.key} sx={f.full ? { gridColumn: "1 / -1" } : {}}>
                            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>{f.label}</Typography>
                            {f.type === "select" ? (
                                <FormControl fullWidth size="small">
                                    <Select value={form[f.key] || ""} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} sx={{ borderRadius: "8px", fontSize: 13 }}>
                                        {(f.options || []).map(o => <MenuItem key={o} value={o} sx={{ fontSize: 13 }}>{o}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            ) : (
                                <TextField fullWidth size="small" value={form[f.key] || ""} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder || ""} sx={inputSx} multiline={f.multiline} rows={f.multiline ? 3 : 1} />
                            )}
                        </Box>
                    ))}
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3, gap: 1.5 }}>
                <Button onClick={onClose} variant="outlined" sx={{ textTransform: "none", borderRadius: "8px", borderColor: "#E2E8F0", color: "#64748B", fontWeight: 600 }} startIcon={<CancelIcon />}>Cancel</Button>
                <Button onClick={() => onSave(form)} variant="contained" sx={{ textTransform: "none", borderRadius: "8px", background: "linear-gradient(135deg,#1E40AF,#2563EB)", fontWeight: 700 }} startIcon={<SaveIcon />}>Save Changes</Button>
            </DialogActions>
        </Dialog>
    );
}

// ─── SWITCH ORG BUTTON ────────────────────────────────────────────────────────
export function SwitchOrgButton({ onOrgSwitch, navigate }) {
    const anchorRef = useRef(null);
    const [open, setOpen] = useState(false);
    const [orgs, setOrgs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [switching, setSwitching] = useState(null);
    const currentAccountId = getFromStorage("accountId", "");

    const fetchOrgs = async () => {
        setLoading(true);
        try {
            const res = await API.get("/api/organizations/switch-list");
            const list = (res.data || []).map(o => ({
                orgId: String(o.account_id),
                name: o.companyName || o.workspace || "Organisation",
                email: o.email || "",
            }));
            setOrgs(list.length > 0 ? list : [{ orgId: currentAccountId, name: getFromStorage("orgName", "My Organisation"), email: getFromStorage("email", "") }]);
        } catch {
            setOrgs([{ orgId: currentAccountId, name: getFromStorage("orgName", "My Organisation"), email: getFromStorage("email", "") }]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { if (open) fetchOrgs(); }, [open]);

    useEffect(() => {
        const handler = () => { if (open) fetchOrgs(); else setOrgs([]); };
        window.addEventListener("orgListChanged", handler);
        window.addEventListener("orgSetupChanged", handler);
        return () => {
            window.removeEventListener("orgListChanged", handler);
            window.removeEventListener("orgSetupChanged", handler);
        };
    }, [open]);

    const handleSwitch = async (org) => {
        if (org.orgId === currentAccountId) { setOpen(false); return; }
        setSwitching(org.orgId);
        try {
            setAuthItem("accountId", String(org.orgId));
            setAuthItem("orgName", org.name || "");
            try {
                const res = await API.get("/api/organizations/switch-list");
                const matched = (res.data || []).find(o => String(o.account_id) === String(org.orgId));
                setAuthItem("orgType", matched?.org_type || "");
                if (matched?.mfgType || matched?.mfg_type) setAuthItem("mfgType", matched.mfgType || matched.mfg_type);
            } catch { }
        } catch (e) {
            console.error("org switch failed:", e);
        } finally {
            setSwitching(null);
            setOpen(false);
            if (onOrgSwitch) onOrgSwitch(org);
            const isHashRouter = window.location.href.includes("/#/");
            window.location.replace(isHashRouter ? "/#/dashboard" : "/dashboard");
        }
    };

    const COLORS = [
        "linear-gradient(135deg,#3B82F6,#1E40AF)",
        "linear-gradient(135deg,#8B5CF6,#5B21B6)",
        "linear-gradient(135deg,#059669,#065f46)",
        "linear-gradient(135deg,#D97706,#92400E)",
    ];

    return (
        <>
            <Tooltip title="Switch Organisation">
                <Box ref={anchorRef} onClick={() => setOpen(o => !o)}
                    sx={{ display: "flex", alignItems: "center", gap: 0.7, height: 36, px: 1.35, borderRadius: "9999px", cursor: "pointer", background: open ? "#DBEAFE" : "linear-gradient(135deg, #EFF6FF 0%, #E0F2FE 100%)", border: `1px solid ${open ? "#2563EB" : "#BAE6FD"}`, transition: "all 0.18s", boxShadow: "0 1px 4px rgba(2, 132, 199, 0.08)", "&:hover": { background: "linear-gradient(135deg, #E0F2FE 0%, #DBEAFE 100%)", borderColor: "#0284C7", boxShadow: "0 2px 10px rgba(2, 132, 199, 0.18)" } }}>
                    <DomainIcon sx={{ fontSize: 15, color: "#0284C7" }} />
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#0C4A6E", maxWidth: 112, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: { xs: "none", md: "block" } }}>
                        {getFromStorage("orgName", `Org #${currentAccountId}`)}
                    </Typography>
                    <KeyboardArrowDownIcon sx={{ fontSize: 15, color: "#0284C7", transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
                </Box>
            </Tooltip>
            <Menu anchorEl={anchorRef.current} open={open} onClose={() => setOpen(false)} sx={{ zIndex: 1300 }} transformOrigin={{ horizontal: "center", vertical: "top" }} anchorOrigin={{ horizontal: "center", vertical: "bottom" }}
                PaperProps={{ sx: { mt: 1.5, borderRadius: "16px", minWidth: 280, maxWidth: 320, boxShadow: "0 20px 60px rgba(15,23,42,0.18)", border: "1px solid #E2E8F0", overflow: "hidden", p: 0 } }}>
                <Box sx={{ background: "linear-gradient(135deg,#0F172A 0%,#1E1B4B 60%,#312E81 100%)", px: 2.5, py: 2 }}>
                    <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#fff" }}>Switch Organisation</Typography>
                    <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.5)", mt: 0.3 }}>
                        Current: <strong style={{ color: "rgba(255,255,255,0.8)" }}>{getFromStorage("orgName", `Org #${currentAccountId}`)}</strong>
                    </Typography>
                </Box>
                <Box sx={{ p: 1, background: "#FAFBFC", maxHeight: 320, overflowY: "auto" }}>
                    {loading && (
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", py: 3, gap: 1.5 }}>
                            <CircularProgress size={18} sx={{ color: "#3B82F6" }} />
                            <Typography sx={{ fontSize: 12.5, color: "#94A3B8" }}>Loading organisations…</Typography>
                        </Box>
                    )}
                    {!loading && orgs.map((org, i) => {
                        const isCurrent = org.orgId === currentAccountId;
                        const isSwitching = switching === org.orgId;
                        return (
                            <Box key={org.orgId} onClick={() => !isSwitching && handleSwitch(org)}
                                sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 1.5, py: 1.3, borderRadius: "10px", mb: 0.4, cursor: isCurrent ? "default" : "pointer", background: isCurrent ? "#EFF6FF" : "#fff", border: `1px solid ${isCurrent ? "#BFDBFE" : "#F1F5F9"}`, transition: "all 0.15s", "&:hover": isCurrent ? {} : { background: "#F8FAFC", borderColor: "#E2E8F0", transform: "translateX(2px)" }, opacity: isSwitching ? 0.6 : 1 }}>
                                <Box sx={{ width: 36, height: 36, borderRadius: "10px", background: COLORS[i % COLORS.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900, color: "#fff", flexShrink: 0 }}>
                                    {(org.name || "O").charAt(0).toUpperCase()}
                                </Box>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#0F172A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{org.name}</Typography>
                                    <Typography sx={{ fontSize: 10.5, color: "#94A3B8" }}>ID: {org.orgId}</Typography>
                                </Box>
                                {isCurrent && <Chip label="Active" size="small" sx={{ background: "#DCFCE7", color: "#15803D", fontWeight: 700, fontSize: 9.5, height: 18 }} />}
                                {isSwitching && <CircularProgress size={14} sx={{ color: "#3B82F6" }} />}
                            </Box>
                        );
                    })}
                </Box>
            </Menu>
        </>
    );
}

// ─── BIZCORE CALENDAR DATE BADGE ─────────────────────────────────────────────
function BizCalTile({ size = 34, date, month }) {
    const d = date || new Date().getDate();
    return (
        <Box
            sx={{
                width: size,
                height: size,
                borderRadius: `${Math.max(7, Math.round(size * 0.24))}px`,
                background: "#FFFFFF",
                border: "1px solid rgba(245, 158, 11, 0.45)",
                boxShadow: "0 4px 12px rgba(245, 158, 11, 0.20)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
                flexShrink: 0,
            }}
        >
            <Box
                sx={{
                    width: "100%",
                    py: "2px",
                    background: "linear-gradient(135deg, #F59E0B 0%, #EA580C 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {month ? (
                    <Typography sx={{ fontSize: Math.max(7, Math.round(size * 0.19)), fontWeight: 800, color: "#FFFFFF", letterSpacing: "0.08em", lineHeight: 1, textTransform: "uppercase" }}>
                        {month}
                    </Typography>
                ) : (
                    <Box sx={{ height: 3 }} />
                )}
            </Box>
            <Typography sx={{ fontSize: Math.round(size * 0.42), fontWeight: 900, color: "#0F172A", lineHeight: 1, pb: `${Math.max(2, Math.round(size * 0.12))}px`, fontVariantNumeric: "tabular-nums" }}>
                {d}
            </Typography>
        </Box>
    );
}

// ─── HELPER: classify date ────────────────────────────────────────────────────
function classifyDate(dateStr) {
    if (!dateStr) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfWeek = new Date(today); endOfWeek.setDate(today.getDate() + 7);
    const endOfMonth = new Date(today); endOfMonth.setDate(today.getDate() + 30);
    let dt = new Date(dateStr);
    if (isNaN(dt.getTime())) {
        const parts = dateStr.split("/");
        if (parts.length === 3) dt = new Date(`${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`);
    }
    if (isNaN(dt.getTime())) return null;
    const recordDay = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    if (recordDay.getTime() === today.getTime()) return "today";
    if (recordDay >= today && recordDay < endOfWeek) return "week";
    if (recordDay >= today && recordDay < endOfMonth) return "month";
    return null;
}

// ─── CALENDAR BUTTON ─────────────────────────────────────────────────────────
export function CalendarButton() {
    const anchorRef = useRef(null);
    const [open, setOpen] = useState(false);
    const [tab, setTab] = useState("today");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [calls, setCalls] = useState([]);
    const [meetings, setMeetings] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [detailItem, setDetailItem] = useState(null); // { data, type }
    const [detailOpen, setDetailOpen] = useState(false);

    // ── Quick Create (Call / Meeting / Task) — box-wise create, opens a pop-view form ──
    const [quickForm, setQuickForm] = useState(null); // null | "call" | "meeting" | "online" | "task"
    const [qSaving, setQSaving] = useState(false);
    const [qSnack, setQSnack] = useState({ open: false, msg: "", type: "success" });
    const showQSnack = (msg, type = "success") => setQSnack({ open: true, msg, type });

    // Preferred meeting platform (persisted in localStorage)
    const [preferredPlatform, setPreferredPlatform] = useState(
        () => localStorage.getItem(PREFERRED_PLATFORM_KEY) || "Jitsi Meet"
    );
    const changePlatform = (v) => { setPreferredPlatform(v); localStorage.setItem(PREFERRED_PLATFORM_KEY, v); };

    const CALL_TYPES = getDropdownValues("CALL_TYPE");
    const CALL_STATUSES = getDropdownValues("CALL_STATUS");
    const MEETING_TYPES = getDropdownValues("MEETING_TYPE");
    const MEETING_STATUSES = getDropdownValues("MEETING_STATUS");
    const MEETING_LOCATIONS = getDropdownValues("LOCATION");
    const MEETING_DURATIONS = getDropdownValues("MEETING_DURATION");
    const TASK_PRIORITIES = getDropdownValues("TASK_PRIORITY");
    const TASK_STATUSES = getDropdownValues("TASK_STATUS");

    const emptyQCall = { contact_name: "", phone: "", call_type: "", status: "", call_date: "", notes: "" };
    const [qCallForm, setQCallForm] = useState(emptyQCall);
    const emptyQMeeting = { title: "", contact: "", location: "", meeting_link: "", meeting_type: "", duration: "", status: "", meeting_date: "", notes: "" };
    const [qMeetForm, setQMeetForm] = useState(emptyQMeeting);
    const emptyQTask = { subject: "", contact: "", company: "", task_owner: "", presales: "", priority: "", status: "", due_date: "", description: "", reminder: false, repeat: false };
    const [qTaskForm, setQTaskForm] = useState(emptyQTask);

    // Online Meeting (quick video meeting) form
    const emptyQOnline = {
        meetingTitle: "", primaryParticipantName: "", primaryParticipantEmail: "",
        platform: preferredPlatform, meetingDate: "", startTime: "",
        plannedDurationMinutes: "30", agenda: "", status: "Planned",
        priority: "Medium", autoCreateMeeting: true,
    };
    const [qOnlineForm, setQOnlineForm] = useState(emptyQOnline);
    const qslOnline = (k, v) => setQOnlineForm(p => ({ ...p, [k]: v }));

    const qslCall = (k, v) => setQCallForm(p => ({ ...p, [k]: v }));
    const qslMeeting = (k, v) => setQMeetForm(p => ({ ...p, [k]: v }));
    const qslTask = (k, v) => setQTaskForm(p => ({ ...p, [k]: v }));

    const openQuickForm = (key) => setQuickForm(key);
    const closeQuickForm = () => { setQuickForm(null); setQSaving(false); };

    const qTF = (form, setFn, name, placeholder, type = "text") => (
        <TextField name={name} value={form[name] || ""} onChange={e => setFn(p => ({ ...p, [name]: e.target.value }))}
            fullWidth placeholder={placeholder} type={type}
            InputLabelProps={type === "date" || type === "datetime-local" ? { shrink: true } : undefined}
            sx={type === "date" || type === "datetime-local" ? TX_DATE : TX} />
    );
    const qSEL = (form, cslFn, key, options, ph) => (
        <FormControl sx={FC_WRAP}>
            <Select value={form[key] || ""} onChange={e => cslFn(key, e.target.value)} displayEmpty sx={SEL_ROOT} MenuProps={MP}>
                <MenuItem value="">
                    <Typography sx={{ color: PLC, fontSize: FS }}>{ph}</Typography>
                </MenuItem>
                {options.map(o => <MenuItem key={o} value={o} sx={{ fontSize: FS }}>{o}</MenuItem>)}
            </Select>
        </FormControl>
    );

    const saveQCall = async () => {
        if (!qCallForm.contact_name) { showQSnack("Contact name is required", "error"); return; }
        setQSaving(true);
        try { await API.post("/Calls", qCallForm); showQSnack("Call logged!"); closeQuickForm(); setQCallForm(emptyQCall); fetchData(); }
        catch { showQSnack("Error logging call", "error"); } finally { setQSaving(false); }
    };
    const saveQMeeting = async () => {
        if (!qMeetForm.title) { showQSnack("Title is required", "error"); return; }
        setQSaving(true);
        try { await API.post("/Meetings", qMeetForm); showQSnack("Meeting scheduled!"); closeQuickForm(); setQMeetForm(emptyQMeeting); fetchData(); }
        catch { showQSnack("Error scheduling meeting", "error"); } finally { setQSaving(false); }
    };
    const saveQOnlineMeeting = async () => {
        if (!qOnlineForm.meetingTitle?.trim()) { showQSnack("Meeting title is required", "error"); return; }
        if (!qOnlineForm.primaryParticipantEmail?.trim()) { showQSnack("Participant email is required", "error"); return; }
        setQSaving(true);
        try {
            const payload = {
                ...qOnlineForm,
                meetingType: "Demo",
                meetingCategory: "Sales",
                source: "Manual",
                organizerName: "",
                organizerEmail: "",
                agenda: qOnlineForm.agenda || qOnlineForm.meetingTitle,
            };
            await API.post("/video-meeting", payload);
            showQSnack(`✅ Online meeting created! ${qOnlineForm.platform} link will be auto-generated.`);
            closeQuickForm();
            setQOnlineForm({ ...emptyQOnline, platform: preferredPlatform });
        } catch (e) {
            showQSnack(e?.response?.data?.error || "Error creating online meeting", "error");
        } finally { setQSaving(false); }
    };
    const saveQTask = async () => {
        if (!qTaskForm.subject) { showQSnack("Subject is required", "error"); return; }
        setQSaving(true);
        try { await API.post("/Tasks", qTaskForm); showQSnack("Task created!"); closeQuickForm(); setQTaskForm(emptyQTask); fetchData(); }
        catch { showQSnack("Error creating task", "error"); } finally { setQSaving(false); }
    };

    const today = new Date();
    const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const FULL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const FULL_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    const fetchData = useCallback(async () => {
        setLoading(true); setError("");
        try {
            const [callsRes, meetingsRes, tasksRes] = await Promise.all([
                API.get("/Calls"), API.get("/Meetings"), API.get("/Tasks"),
            ]);
            setCalls(callsRes.data || []); setMeetings(meetingsRes.data || []); setTasks(tasksRes.data || []);
        } catch (e) { setError("Could not load calendar data."); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { if (open) fetchData(); }, [open, fetchData]);

    const inTab = (item, dateField) => {
        const bucket = classifyDate(item[dateField]);
        if (tab === "today") return bucket === "today";
        if (tab === "week") return bucket === "today" || bucket === "week";
        return bucket === "today" || bucket === "week" || bucket === "month";
    };

    const filteredCalls = calls.filter(c => inTab(c, "call_date"));
    const filteredMeetings = meetings.filter(m => inTab(m, "meeting_date"));
    const filteredTasks = tasks.filter(t => inTab(t, "due_date"));
    const totalBadge = filteredCalls.length + filteredMeetings.length + filteredTasks.length;

    const statusChip = (status) => {
        const cfg = {
            Planned: { bg: "#EFF6FF", tx: "#1D4ED8" }, Completed: { bg: "#DCFCE7", tx: "#15803D" },
            Missed: { bg: "#FEF2F2", tx: "#B91C1C" }, Cancelled: { bg: "#F1F5F9", tx: "#64748B" },
            Scheduled: { bg: "#EFF6FF", tx: "#1D4ED8" }, Rescheduled: { bg: "#FFF7ED", tx: "#C2410C" },
            Pending: { bg: "#FEF9C3", tx: "#854D0E" }, "In Progress": { bg: "#DBEAFE", tx: "#1E40AF" },
            Deferred: { bg: "#F1F5F9", tx: "#64748B" }, "Not Started": { bg: "#F1F5F9", tx: "#64748B" },
        };
        const c = cfg[status] || { bg: "#F1F5F9", tx: "#64748B" };
        return <Chip label={status || "—"} size="small" sx={{ background: c.bg, color: c.tx, fontWeight: 700, fontSize: 10, height: 18, ml: 0.5 }} />;
    };

    const priChip = (priority) => {
        const cfg = { High: ["#FEE2E2", "#B91C1C"], Medium: ["#FEF3C7", "#92400E"], Low: ["#F1F5F9", "#64748B"] };
        const [bg, tx] = cfg[priority] || ["#F1F5F9", "#64748B"];
        return <Chip label={priority || "—"} size="small" sx={{ background: bg, color: tx, fontWeight: 700, fontSize: 10, height: 18, ml: 0.5 }} />;
    };

    const TABS = [{ key: "today", label: "Today" }, { key: "week", label: "This Week" }, { key: "month", label: "This Month" }];

    const SectionLabel = ({ icon, children }) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, mb: 1, mt: 1.5 }}>
            <Typography sx={{ fontSize: 13 }}>{icon}</Typography>
            <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#94A3B8", letterSpacing: "0.09em", textTransform: "uppercase" }}>{children}</Typography>
        </Box>
    );

    const CalItem = ({ dot, dotBorder, title, meta, chipEl, hoverBg, onClick }) => (
        <Box onClick={onClick} sx={{
            display: "flex", alignItems: "flex-start", gap: 1.2, p: "11px 13px",
            borderRadius: "14px", border: "1px solid rgba(255,255,255,0.78)",
            mb: 1, cursor: "pointer", background: NEU_BG, boxShadow: NEU_RAISED_SM,
            transition: "all 0.16s",
            "&:hover": { background: hoverBg || NEU_BG, transform: "translateY(-1px)" },
            "&:active": { boxShadow: NEU_INSET_SM },
        }}>
            <Box sx={{ width: 9, height: 9, borderRadius: "50%", background: dot, border: `2px solid ${dotBorder}`, flexShrink: 0, mt: 0.55 }} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0.5 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#0F172A" }}>{title || "—"}</Typography>
                    {chipEl}
                </Box>
                <Typography sx={{ fontSize: 11, color: "#64748B", mt: 0.3 }}>{meta}</Typography>
            </Box>
        </Box>
    );

    return (
        <>
            <Tooltip title="My Calendar">
                <Box ref={anchorRef} onClick={() => setOpen(o => !o)} sx={{ display: "flex", alignItems: "center", gap: 0.75, height: 36, px: 1.2, borderRadius: "9999px", cursor: "pointer", background: open ? "#FFEDD5" : "linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)", border: `1px solid ${open ? "#EA580C" : "#FCD34D"}`, transition: "all 0.18s", position: "relative", boxShadow: "0 1px 4px rgba(245, 158, 11, 0.12)", "&:hover": { background: "linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)", borderColor: "#D97706", boxShadow: "0 2px 10px rgba(217, 119, 6, 0.22)" } }}>
                    <Box sx={{ width: 22, height: 22, borderRadius: "6px", background: "#FFFFFF", border: "1px solid #F59E0B", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
                        <Box sx={{ width: "100%", height: 5, background: "linear-gradient(90deg, #F59E0B, #EA580C)" }} />
                        <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#0F172A", lineHeight: 1, pb: "2px", fontVariantNumeric: "tabular-nums" }}>{today.getDate()}</Typography>
                    </Box>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#92400E", letterSpacing: "0.04em", textTransform: "uppercase", lineHeight: 1 }}>{MONTH_NAMES[today.getMonth()]}</Typography>
                    {totalBadge > 0 && (
                        <Box sx={{ position: "absolute", top: -4, right: -4, minWidth: 16, height: 16, px: 0.4, borderRadius: "9999px", background: "#EF4444", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: "#fff", border: "1.5px solid #fff", boxShadow: "0 1px 4px rgba(239,68,68,0.4)" }}>
                            {totalBadge > 9 ? "9+" : totalBadge}
                        </Box>
                    )}
                </Box>
            </Tooltip>

            <Menu anchorEl={anchorRef.current} open={open} onClose={() => setOpen(false)} sx={{ zIndex: 1300 }} transformOrigin={{ horizontal: "right", vertical: "top" }} anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                PaperProps={{
                    sx: {
                        mt: 1.5, borderRadius: "24px", width: 428, maxWidth: "calc(100vw - 24px)",
                        background: NEU_BG,
                        border: "1.5px solid rgba(255,255,255,0.85)",
                        boxShadow: "0 24px 64px rgba(15,23,42,0.24), inset 0 1px 0 rgba(255,255,255,0.9)",
                        overflow: "hidden", "& .MuiList-root": { p: 0 },
                    },
                }}>
                {/* Soft-UI Neumorphic Header */}
                <Box sx={{ background: NEU_BG, px: 2.25, py: 2, display: "flex", alignItems: "center", gap: 1.5, borderBottom: "1px solid rgba(203,213,225,0.6)" }}>
                    <BizCalTile size={42} date={today.getDate()} month={MONTH_NAMES[today.getMonth()]} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                            <Typography sx={{ fontSize: 16, fontWeight: 900, color: "#0F172A", lineHeight: 1.2 }}>My Schedule</Typography>
                            {totalBadge > 0 && (
                                <Chip label={`${totalBadge} Active`} size="small" sx={{ height: 19, fontSize: 9.5, fontWeight: 800, background: NEU_SURFACE, boxShadow: NEU_INSET_SM, color: "#059669", border: "1px solid #86EFAC" }} />
                            )}
                        </Box>
                        <Typography sx={{ fontSize: 11, color: "#64748B", mt: 0.3, fontWeight: 600 }}>{FULL_DAYS[today.getDay()]}, {today.getDate()} {FULL_MONTHS[today.getMonth()]} {today.getFullYear()}</Typography>
                    </Box>
                    <Tooltip title="Refresh Schedule">
                        <IconButton onClick={(e) => { e.stopPropagation(); fetchData(); }} disabled={loading} sx={{ width: 32, height: 32, borderRadius: "10px", color: "#4F46E5", background: NEU_BG, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.8)", "&:active": { boxShadow: NEU_INSET_SM } }}>
                            <RefreshIcon sx={{ fontSize: 16, animation: loading ? "spin 1s linear infinite" : "none", "@keyframes spin": { from: { transform: "rotate(0deg)" }, to: { transform: "rotate(360deg)" } } }} />
                        </IconButton>
                    </Tooltip>
                    <IconButton onClick={() => setOpen(false)} sx={{ width: 32, height: 32, borderRadius: "10px", color: "#475569", background: NEU_BG, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.8)", "&:hover": { color: "#DC2626" }, "&:active": { boxShadow: NEU_INSET_SM } }}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
                </Box>

                {/* Quick Create 4-Tile Strip (Neumorphic) */}
                <Box sx={{ px: 2, pt: 1.6, pb: 1.4, background: NEU_BG }}>
                    <Typography sx={{ fontSize: 10, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", mb: 1 }}>
                        Quick Schedule
                    </Typography>
                    <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1 }}>
                        {[
                            { key: "call", label: "Call", icon: <CallIcon sx={{ fontSize: 16 }} />, color: "#059669", grad: "linear-gradient(135deg,#D1FAE5,#A7F3D0)" },
                            { key: "meeting", label: "In-Person", icon: <EventIcon sx={{ fontSize: 16 }} />, color: "#D97706", grad: "linear-gradient(135deg,#FEF3C7,#FDE68A)" },
                            { key: "online", label: "Online Meet", icon: <VideoCallIcon sx={{ fontSize: 16 }} />, color: "#2563EB", grad: "linear-gradient(135deg,#DBEAFE,#BFDBFE)" },
                            { key: "task", label: "Task", icon: <TaskAltIcon sx={{ fontSize: 16 }} />, color: "#7C3AED", grad: "linear-gradient(135deg,#EDE9FE,#DDD6FE)" },
                        ].map(b => (
                            <Box key={b.key} onClick={() => openQuickForm(b.key)}
                                sx={{
                                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                                    gap: 0.65, py: 1.1, px: 0.5, borderRadius: "15px", cursor: "pointer",
                                    background: NEU_BG, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.82)",
                                    transition: "all 0.16s ease", minWidth: 0,
                                    "&:hover": { transform: "translateY(-1.5px)", borderColor: `${b.color}55` },
                                    "&:active": { boxShadow: NEU_INSET },
                                }}>
                                <Box sx={{ width: 32, height: 32, borderRadius: "10px", background: b.grad, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.85)", display: "flex", alignItems: "center", justifyContent: "center", color: b.color }}>
                                    {b.icon}
                                </Box>
                                <Typography sx={{ fontSize: 10, fontWeight: 800, color: "#0F172A", textAlign: "center", lineHeight: 1.15, whiteSpace: "nowrap" }}>+ {b.label}</Typography>
                            </Box>
                        ))}
                    </Box>
                </Box>

                {/* Inset Segmented Period Switcher */}
                <Box sx={{ px: 2, py: 1, background: NEU_BG, borderTop: "1px solid rgba(203,213,225,0.45)", borderBottom: "1px solid rgba(203,213,225,0.45)" }}>
                    <Box sx={{ display: "flex", gap: 0.6, p: "4px", borderRadius: "14px", background: NEU_SURFACE, boxShadow: NEU_INSET, border: "1px solid rgba(255,255,255,0.68)" }}>
                        {TABS.map(t => {
                            const active = tab === t.key;
                            return (
                                <Box key={t.key} onClick={() => setTab(t.key)}
                                    sx={{
                                        flex: 1, py: 0.75, textAlign: "center", fontSize: 12, fontWeight: active ? 800 : 600,
                                        color: active ? "#4338CA" : "#64748B", cursor: "pointer",
                                        borderRadius: "10px",
                                        background: active ? NEU_BG : "transparent",
                                        boxShadow: active ? NEU_RAISED_SM : "none",
                                        border: active ? "1px solid rgba(255,255,255,0.82)" : "1px solid transparent",
                                        transition: "all 0.18s ease",
                                    }}>
                                    {t.label}
                                </Box>
                            );
                        })}
                    </Box>
                </Box>

                <Box sx={{ maxHeight: 410, overflowY: "auto", p: 2, background: NEU_BG }}>
                    {loading && (<Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 5, gap: 1.5 }}><CircularProgress size={26} sx={{ color: "#4F46E5" }} /><Typography sx={{ fontSize: 12.5, color: "#64748B", fontWeight: 600 }}>Syncing schedule…</Typography></Box>)}
                    {!loading && error && (<Box sx={{ p: 2, background: "#F9EAEB", boxShadow: NEU_INSET_SM, borderRadius: "14px", border: "1px solid #FCA5A5", mb: 1 }}><Typography sx={{ fontSize: 12.5, color: "#DC2626" }}>{error}</Typography><Button size="small" onClick={fetchData} sx={{ mt: 1, textTransform: "none", fontSize: 12, color: "#4F46E5", fontWeight: 700 }}>Retry</Button></Box>)}
                    {!loading && !error && (
                        <>
                            {/* Compact Neumorphic KPI Summary Bar */}
                            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1, mb: 1.8 }}>
                                {[
                                    { l: "Calls", n: filteredCalls.length, tx: "#047857", dot: "#10B981" },
                                    { l: "Meetings", n: filteredMeetings.length, tx: "#B45309", dot: "#F59E0B" },
                                    { l: "Tasks", n: filteredTasks.length, tx: "#6D28D9", dot: "#8B5CF6" },
                                ].map(s => (
                                    <Box key={s.l} sx={{ background: NEU_BG, borderRadius: "14px", px: 1.25, py: 0.95, border: "1px solid rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: NEU_RAISED_SM }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.65 }}>
                                            <Box sx={{ width: 7, height: 7, borderRadius: "50%", background: s.dot }} />
                                            <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569" }}>{s.l}</Typography>
                                        </Box>
                                        <Box sx={{ px: 0.9, py: 0.15, borderRadius: "9999px", background: NEU_SURFACE, boxShadow: NEU_INSET_SM, fontSize: 12, fontWeight: 800, color: s.tx, fontVariantNumeric: "tabular-nums" }}>
                                            {s.n}
                                        </Box>
                                    </Box>
                                ))}
                            </Box>
                            {filteredCalls.length > 0 && (<><SectionLabel icon="📞">Calls</SectionLabel>{filteredCalls.map((c, i) => (<CalItem key={c.id || i} dot="#22C55E" dotBorder="#BBF7D0" title={c.contact_name || c.subject || "Call"} meta={[c.call_date ? new Date(c.call_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null, c.call_type].filter(Boolean).join(" · ")} chipEl={statusChip(c.status)} hoverBg="#E8F3EE" onClick={() => { setDetailItem({ data: c, type: "call" }); setDetailOpen(true); }} />))}</>)}
                            {filteredMeetings.length > 0 && (<><SectionLabel icon="📅">Meetings</SectionLabel>{filteredMeetings.map((m, i) => (<CalItem key={m.id || i} dot="#F59E0B" dotBorder="#FDE68A" title={m.title || "Meeting"} meta={[m.meeting_date ? new Date(m.meeting_date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null, m.location || m.meeting_type].filter(Boolean).join(" · ")} chipEl={statusChip(m.status)} hoverBg="#F3EFE4" onClick={() => { setDetailItem({ data: m, type: "meeting" }); setDetailOpen(true); }} />))}</>)}
                            {filteredTasks.length > 0 && (<><SectionLabel icon="✅">Tasks</SectionLabel>{filteredTasks.map((t, i) => (<CalItem key={t.id || i} dot="#7C3AED" dotBorder="#DDD6FE" title={t.subject || "Task"} meta={["Due: " + (t.due_date || "—"), t.task_owner].filter(Boolean).join(" · ")} chipEl={priChip(t.priority)} hoverBg="#EDEAF7" onClick={() => { setDetailItem({ data: t, type: "task" }); setDetailOpen(true); }} />))}</>)}
                            {filteredCalls.length === 0 && filteredMeetings.length === 0 && filteredTasks.length === 0 && (
                                <Box sx={{ textAlign: "center", py: 3.5, px: 2, background: NEU_SURFACE, boxShadow: NEU_INSET, borderRadius: "18px", border: "1px solid rgba(255,255,255,0.68)" }}>
                                    <Box sx={{ width: 52, height: 52, borderRadius: "16px", background: NEU_BG, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.85)", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 1.25 }}>
                                        <CalendarMonthIcon sx={{ fontSize: 26, color: "#4F46E5" }} />
                                    </Box>
                                    <Typography sx={{ fontSize: 13.5, color: "#0F172A", fontWeight: 800, mb: 0.35 }}>You're all clear!</Typography>
                                    <Typography sx={{ fontSize: 11.5, color: "#64748B", fontWeight: 500 }}>
                                        No calls, meetings, or tasks scheduled {tab === "today" ? "for today" : tab === "week" ? "this week" : "this month"}. Use Quick Schedule above to add one.
                                    </Typography>
                                </Box>
                            )}
                        </>
                    )}
                </Box>
            </Menu>

            {/* ── Detail Popup (Neumorphic) ── */}
            <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="xs" fullWidth
                BackdropProps={{ sx: { backdropFilter: "blur(8px)", backgroundColor: "rgba(15, 23, 42, 0.38)" } }}
                PaperProps={{ sx: { borderRadius: "24px", overflow: "hidden", background: NEU_BG, border: "1.5px solid rgba(255,255,255,0.85)", boxShadow: "0 24px 60px rgba(15,23,42,0.24)" } }}>
                {detailItem && (() => {
                    const { data: d, type } = detailItem;
                    const isCall = type === "call";
                    const isTask = type === "task";
                    const isMtg = type === "meeting";
                    const accent = isCall ? "#059669" : isTask ? "#7C3AED" : "#D97706";
                    const icon = isCall ? "📞" : isTask ? "⚡" : "📅";
                    const title = isCall ? (d.subject || d.contact_name || "Call") : isTask ? (d.subject || "Task") : (d.title || "Meeting");

                    const Row = ({ label, value }) => value ? (
                        <Box sx={{ display: "flex", gap: 1.5, py: 0.85, borderBottom: "1px solid rgba(203,213,225,0.5)", "&:last-child": { borderBottom: "none" } }}>
                            <Typography sx={{ fontSize: "10.5px", fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", minWidth: 90, flexShrink: 0, pt: 0.15 }}>{label}</Typography>
                            <Typography sx={{ fontSize: "13px", color: "#0F172A", fontWeight: 600, flex: 1, wordBreak: "break-word" }}>{value}</Typography>
                        </Box>
                    ) : null;

                    return (
                        <>
                            <Box sx={{ px: 2.5, py: 2, background: NEU_BG, borderBottom: "1px solid rgba(203,213,225,0.6)", display: "flex", alignItems: "center", gap: 1.5 }}>
                                <Box sx={{ width: 40, height: 40, borderRadius: "12px", background: NEU_BG, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.85)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19 }}>{icon}</Box>
                                <Box sx={{ flex: 1 }}>
                                    <Typography sx={{ fontSize: "15px", fontWeight: 800, color: accent, lineHeight: 1.2 }}>{title}</Typography>
                                    <Typography sx={{ fontSize: "11px", color: "#64748B", mt: 0.3, textTransform: "capitalize", fontWeight: 600 }}>{type} Details</Typography>
                                </Box>
                                <IconButton size="small" onClick={() => setDetailOpen(false)} sx={{ width: 32, height: 32, borderRadius: "10px", background: NEU_BG, boxShadow: NEU_RAISED_SM, color: "#475569", "&:hover": { color: "#DC2626" }, "&:active": { boxShadow: NEU_INSET_SM } }}><CloseIcon sx={{ fontSize: 16 }} /></IconButton>
                            </Box>
                            <DialogContent sx={{ px: 2.5, py: 2, background: NEU_BG }}>
                                <Box sx={{ background: NEU_SURFACE, boxShadow: NEU_INSET, borderRadius: "16px", p: "10px 14px", border: "1px solid rgba(255,255,255,0.68)" }}>
                                    {isCall && (
                                        <Box>
                                            <Row label="Contact" value={d.contact_name} />
                                            <Row label="Type" value={d.call_type} />
                                            <Row label="Status" value={d.status} />
                                            <Row label="Date" value={d.call_date ? new Date(d.call_date).toLocaleString() : null} />
                                            <Row label="Duration" value={d.duration_min ? `${d.duration_min} min` : null} />
                                            <Row label="Owner" value={d.call_owner} />
                                            <Row label="Notes" value={d.notes || d.agenda} />
                                        </Box>
                                    )}
                                    {isTask && (
                                        <Box>
                                            <Row label="Subject" value={d.subject} />
                                            <Row label="Status" value={d.status} />
                                            <Row label="Priority" value={d.priority} />
                                            <Row label="Due Date" value={d.due_date} />
                                            <Row label="Owner" value={d.task_owner || d.owner} />
                                            <Row label="Description" value={d.description} />
                                        </Box>
                                    )}
                                    {isMtg && (
                                        <Box>
                                            <Row label="Title" value={d.title} />
                                            <Row label="Type" value={d.meeting_type} />
                                            <Row label="Status" value={d.status} />
                                            <Row label="Date" value={d.meeting_date ? new Date(d.meeting_date).toLocaleString() : null} />
                                            <Row label="Location" value={d.location} />
                                            <Row label="Owner" value={d.presales || d.owner} />
                                            <Row label="Contact" value={d.contact} />
                                            <Row label="Agenda" value={d.notes || d.agenda} />
                                        </Box>
                                    )}
                                </Box>
                            </DialogContent>
                            <DialogActions sx={{ px: 2.5, pb: 2, pt: 1, background: NEU_BG }}>
                                <Button onClick={() => setDetailOpen(false)} sx={{ textTransform: "none", borderRadius: "9999px", background: NEU_BG, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.8)", color: "#475569", px: 3, fontWeight: 700, fontSize: 13, "&:active": { boxShadow: NEU_INSET_SM } }}>Close</Button>
                            </DialogActions>
                        </>
                    );
                })()}
            </Dialog>

            {/* ── Quick Schedule: Log a Call (Neumorphic + JSON Dropdowns) ── */}
            <QCDialog open={quickForm === "call"} onClose={closeQuickForm} title="Log a Call" subtitle="Record a call interaction" color="#059669" icon={<CallIcon sx={{ fontSize: 18 }} />} onSave={saveQCall} saving={qSaving} saveLabel="Log Call">
                <SL c="#059669">Call Details</SL>
                <Box sx={ROW}><Box sx={COL}><FF label="Contact Name" req>{qTF(qCallForm, setQCallForm, "contact_name", "Contact name")}</FF></Box><Box sx={COL}><FF label="Phone">{qTF(qCallForm, setQCallForm, "phone", "Phone number")}</FF></Box></Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Call Type">{qSEL(qCallForm, qslCall, "call_type", CALL_TYPES, "Select call type")}</FF></Box>
                    <Box sx={COL}><FF label="Status">{qSEL(qCallForm, qslCall, "status", CALL_STATUSES, "Select status")}</FF></Box>
                </Box>
                <Box sx={ROW}><Box sx={{ width: "100%" }}><FF label="Date & Time">{qTF(qCallForm, setQCallForm, "call_date", "", "datetime-local")}</FF></Box></Box>
                <Box sx={{ ...ROW, mb: 0 }}><Box sx={{ width: "100%" }}><FF label="Notes"><TextField name="notes" value={qCallForm.notes || ""} onChange={e => setQCallForm(p => ({ ...p, notes: e.target.value }))} fullWidth multiline rows={3} placeholder="Call notes…" sx={TX_MULTI} /></FF></Box></Box>
            </QCDialog>

            {/* ── Quick Schedule: Schedule a Meeting (Neumorphic + JSON Location/Duration/Type/Status Dropdowns) ── */}
            <QCDialog open={quickForm === "meeting"} onClose={closeQuickForm} title="Schedule a Meeting" subtitle="Add a new meeting to your calendar" color="#D97706" icon={<EventIcon sx={{ fontSize: 18 }} />} onSave={saveQMeeting} saving={qSaving} saveLabel="Schedule Meeting">
                <SL c="#D97706">Meeting Details</SL>
                <Box sx={ROW}><Box sx={{ width: "100%" }}><FF label="Title" req>{qTF(qMeetForm, setQMeetForm, "title", "Meeting title")}</FF></Box></Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Contact">{qTF(qMeetForm, setQMeetForm, "contact", "Contact name")}</FF></Box>
                    <Box sx={COL}><FF label="Location"><NeuCombo value={qMeetForm.location} onChange={v => qslMeeting("location", v)} options={MEETING_LOCATIONS} placeholder="Select or type location" /></FF></Box>
                </Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Meeting Link">{qTF(qMeetForm, setQMeetForm, "meeting_link", "https://…")}</FF></Box>
                    <Box sx={COL}><FF label="Duration (mins)"><NeuCombo value={qMeetForm.duration} onChange={v => qslMeeting("duration", v)} options={MEETING_DURATIONS} placeholder="Select duration (e.g. 60)" /></FF></Box>
                </Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Type">{qSEL(qMeetForm, qslMeeting, "meeting_type", MEETING_TYPES, "Select meeting type")}</FF></Box>
                    <Box sx={COL}><FF label="Status">{qSEL(qMeetForm, qslMeeting, "status", MEETING_STATUSES, "Select status")}</FF></Box>
                </Box>
                <Box sx={ROW}><Box sx={{ width: "100%" }}><FF label="Date & Time">{qTF(qMeetForm, setQMeetForm, "meeting_date", "", "datetime-local")}</FF></Box></Box>
                <Box sx={{ ...ROW, mb: 0 }}><Box sx={{ width: "100%" }}><FF label="Notes"><TextField name="notes" value={qMeetForm.notes || ""} onChange={e => setQMeetForm(p => ({ ...p, notes: e.target.value }))} fullWidth multiline rows={3} placeholder="Meeting agenda…" sx={TX_MULTI} /></FF></Box></Box>
            </QCDialog>

            {/* ── Quick Schedule: New Task (Neumorphic) ── */}
            <QCDialog open={quickForm === "task"} onClose={closeQuickForm} title="Create New Task" subtitle="Fill in the task information" color="#7C3AED" icon={<TaskAltIcon sx={{ fontSize: 18 }} />} onSave={saveQTask} saving={qSaving} saveLabel="Create Task">
                <SL c="#7C3AED">Task Details</SL>
                <Box sx={ROW}><Box sx={{ width: "100%" }}><FF label="Subject" req>{qTF(qTaskForm, setQTaskForm, "subject", "Task subject")}</FF></Box></Box>
                <Box sx={ROW}><Box sx={COL}><FF label="Contact">{qTF(qTaskForm, setQTaskForm, "contact", "Contact name")}</FF></Box><Box sx={COL}><FF label="Company">{qTF(qTaskForm, setQTaskForm, "company", "Company name")}</FF></Box></Box>
                <Box sx={ROW}><Box sx={COL}><FF label="Task Owner">{qTF(qTaskForm, setQTaskForm, "task_owner", "Owner")}</FF></Box><Box sx={COL}><FF label="Presales">{qTF(qTaskForm, setQTaskForm, "presales", "Presales")}</FF></Box></Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Priority">{qSEL(qTaskForm, qslTask, "priority", TASK_PRIORITIES, "Select priority")}</FF></Box>
                    <Box sx={COL}><FF label="Status">{qSEL(qTaskForm, qslTask, "status", TASK_STATUSES, "Select status")}</FF></Box>
                </Box>
                <Box sx={ROW}><Box sx={{ width: "100%" }}><FF label="Due Date">{qTF(qTaskForm, setQTaskForm, "due_date", "", "date")}</FF></Box></Box>
                <Box sx={{ ...ROW, mb: 2 }}><Box sx={{ width: "100%" }}><FF label="Description"><TextField name="description" value={qTaskForm.description || ""} onChange={e => setQTaskForm(p => ({ ...p, description: e.target.value }))} fullWidth multiline rows={3} placeholder="Task description…" sx={TX_MULTI} /></FF></Box></Box>
                <SL c="#7C3AED">Options</SL>
                <Box sx={{ ...ROW, mb: 0 }}>
                    <Box sx={COL}><Box onClick={() => setQTaskForm(p => ({ ...p, reminder: !p.reminder }))} sx={{ p: 1.4, cursor: "pointer", borderRadius: "14px", background: qTaskForm.reminder ? "#EAE6F7" : NEU_BG, boxShadow: qTaskForm.reminder ? NEU_INSET : NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.75)", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.16s" }}><Typography sx={{ fontSize: 13, fontWeight: 700, color: qTaskForm.reminder ? "#6D28D9" : "#475569" }}>Reminder</Typography><Switch checked={!!qTaskForm.reminder} onChange={() => setQTaskForm(p => ({ ...p, reminder: !p.reminder }))} onClick={e => e.stopPropagation()} size="small" /></Box></Box>
                    <Box sx={COL}><Box onClick={() => setQTaskForm(p => ({ ...p, repeat: !p.repeat }))} sx={{ p: 1.4, cursor: "pointer", borderRadius: "14px", background: qTaskForm.repeat ? "#EAE6F7" : NEU_BG, boxShadow: qTaskForm.repeat ? NEU_INSET : NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.75)", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.16s" }}><Typography sx={{ fontSize: 13, fontWeight: 700, color: qTaskForm.repeat ? "#6D28D9" : "#475569" }}>Repeat</Typography><Switch checked={!!qTaskForm.repeat} onChange={() => setQTaskForm(p => ({ ...p, repeat: !p.repeat }))} onClick={e => e.stopPropagation()} size="small" /></Box></Box>
                </Box>
            </QCDialog>

            {/* ── Quick Schedule: Online Meeting (Neumorphic + JSON Dropdowns) ── */}
            <QCDialog open={quickForm === "online"} onClose={closeQuickForm}
                title="Start Online Meeting" subtitle="Quick video meeting — link auto-generated"
                color="#2563EB" icon={<VideoCallIcon sx={{ fontSize: 18 }} />}
                onSave={saveQOnlineMeeting} saving={qSaving} saveLabel="Create Meeting">

                {/* Preferred Platform selector (Neumorphic tiles) */}
                <Box sx={{ mb: 2.2, p: 1.75, borderRadius: "18px", background: NEU_BG, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.8)" }}>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#1E40AF", textTransform: "uppercase", letterSpacing: "0.06em", mb: 1.2 }}>
                        🌐 Preferred Meeting Platform
                    </Typography>
                    <Box sx={{ display: "flex", gap: 1 }}>
                        {["Jitsi Meet", "Google Meet", "Zoom", "Microsoft Teams"].map(p => {
                            const active = qOnlineForm.platform === p;
                            return (
                                <Box key={p} onClick={() => { changePlatform(p); qslOnline("platform", p); }}
                                    sx={{
                                        flex: 1, py: 1.1, px: 0.5, textAlign: "center", borderRadius: "12px", cursor: "pointer",
                                        border: active ? "1.5px solid #2563EB" : "1px solid rgba(255,255,255,0.75)",
                                        background: active ? NEU_SURFACE : NEU_BG,
                                        boxShadow: active ? NEU_INSET : NEU_RAISED_SM,
                                        transition: "all .15s",
                                    }}>
                                    <Typography sx={{ fontSize: 10.5, fontWeight: active ? 800 : 700, color: active ? "#1D4ED8" : "#475569", lineHeight: 1.25 }}>
                                        {p === "Jitsi Meet" ? "🟠" : p === "Google Meet" ? "🟢" : p === "Zoom" ? "🎥" : "🟣"} {p.replace(" Meet", "").replace("Microsoft ", "")}
                                    </Typography>
                                </Box>
                            );
                        })}
                    </Box>
                    {(qOnlineForm.platform === "Jitsi Meet") && (
                        <Typography sx={{ fontSize: 11, color: "#065F46", mt: 1.2, background: "#E6F4EC", boxShadow: NEU_INSET_SM, border: "1px solid #86EFAC", borderRadius: "10px", p: "6px 10px" }}>
                            ✅ Free, no login needed for participants — link auto-created on save
                        </Typography>
                    )}
                    {(qOnlineForm.platform === "Google Meet") && (
                        <Typography sx={{ fontSize: 11, color: "#1E40AF", mt: 1.2, background: "#E8EFFC", boxShadow: NEU_INSET_SM, border: "1px solid #93C5FD", borderRadius: "10px", p: "6px 10px" }}>
                            🔗 Requires Google Calendar connected — see Video Meeting settings
                        </Typography>
                    )}
                </Box>

                <SL c="#2563EB">Meeting Details</SL>
                <Box sx={ROW}><Box sx={{ width: "100%" }}><FF label="Meeting Title" req>{qTF(qOnlineForm, setQOnlineForm, "meetingTitle", "e.g. Quick Sync, Product Demo")}</FF></Box></Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Participant Name">{qTF(qOnlineForm, setQOnlineForm, "primaryParticipantName", "Full name")}</FF></Box>
                    <Box sx={COL}><FF label="Participant Email" req>{qTF(qOnlineForm, setQOnlineForm, "primaryParticipantEmail", "email@domain.com")}</FF></Box>
                </Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Date">{qTF(qOnlineForm, setQOnlineForm, "meetingDate", "", "date")}</FF></Box>
                    <Box sx={COL}><FF label="Duration (min)"><NeuCombo value={qOnlineForm.plannedDurationMinutes} onChange={v => qslOnline("plannedDurationMinutes", v)} options={MEETING_DURATIONS} placeholder="Select duration" /></FF></Box>
                </Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Status">{qSEL(qOnlineForm, qslOnline, "status", MEETING_STATUSES, "Select status")}</FF></Box>
                    <Box sx={COL}><FF label="Priority">{qSEL(qOnlineForm, qslOnline, "priority", TASK_PRIORITIES, "Select priority")}</FF></Box>
                </Box>
                <Box sx={{ ...ROW, mb: 0 }}><Box sx={{ width: "100%" }}><FF label="Agenda / Notes">
                    <TextField name="agenda" value={qOnlineForm.agenda || ""} onChange={e => setQOnlineForm(p => ({ ...p, agenda: e.target.value }))}
                        fullWidth multiline rows={2} placeholder="What this meeting is about…" sx={TX_MULTI} />
                </FF></Box></Box>
            </QCDialog>

            <Snackbar open={qSnack.open} autoHideDuration={3500} onClose={() => setQSnack(p => ({ ...p, open: false }))} anchorOrigin={{ vertical: "top", horizontal: "right" }}>
                <Alert severity={qSnack.type} variant="filled" onClose={() => setQSnack(p => ({ ...p, open: false }))} sx={{ borderRadius: "10px", fontWeight: 600 }}>{qSnack.msg}</Alert>
            </Snackbar>
        </>
    );
}

// ─── BUG FIX A: IField, SectionHeader, SectionWrap moved OUTSIDE ProfileModal ─
// These accept setEditData and editData as props so they can still update state,
// but are now stable top-level components — React will NOT recreate them on render,
// so inputs keep focus while the user types.

// ─── PROFILE FIELD COMPONENTS (uses top-level NEU_BG / NEU_RAISED / NEU_INSET) ─

function IField({ label, fieldKey, section, type = "text", options, readOnly = false, editSection, editData, setEditData, profileData }) {
    const isEditing = !readOnly && editSection === section;
    const val = isEditing ? (editData[fieldKey] ?? "") : (profileData[fieldKey] ?? "");
    const displayVal = type === "select" && Array.isArray(options)
        ? (options.find(o => (typeof o === "object" ? String(o.value) : String(o)) === String(val))?.label || val)
        : val;
    return (
        <Box sx={{
            background: isEditing ? "#EFF4FB" : "#E7EDF6",
            border: isEditing ? "1.5px solid #4F46E5" : "1px solid rgba(255,255,255,0.65)",
            boxShadow: isEditing
                ? "inset 2px 2px 5px #CBD6E6, inset -2px -2px 5px #FFFFFF, 0 0 0 3px rgba(79,70,229,0.12)"
                : NEU_INSET,
            borderRadius: "14px",
            p: "11px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 0.45,
            transition: "all 0.2s ease",
        }}>
            <Typography sx={{ fontSize: 10, fontWeight: 800, color: isEditing ? "#4F46E5" : "#64748B", textTransform: "uppercase", letterSpacing: "0.07em" }}>
                {label}
            </Typography>
            {isEditing ? (
                type === "select" ? (
                    <FormControl size="small" sx={{ mt: 0.2 }}>
                        <Select
                            displayEmpty
                            value={val || ""}
                            onChange={e => setEditData(p => ({ ...p, [fieldKey]: e.target.value }))}
                            MenuProps={{ sx: { zIndex: 10000 } }}
                            sx={{
                                fontSize: 13, fontWeight: 600, color: "#0F172A", borderRadius: "10px", background: "#FFFFFF",
                                "& .MuiOutlinedInput-notchedOutline": { borderColor: "#C7D2FE" },
                                "& .MuiSelect-select": { py: "5px", px: "10px" },
                            }}
                        >
                            <MenuItem value="" sx={{ fontSize: 13, color: "#94A3B8" }}>Select {label}</MenuItem>
                            {(options || []).map((o, idx) => {
                                const optVal = typeof o === "object" ? o.value : o;
                                const optLbl = typeof o === "object" ? o.label : o;
                                return <MenuItem key={`${optVal}-${idx}`} value={optVal} sx={{ fontSize: 13 }}>{optLbl}</MenuItem>;
                            })}
                        </Select>
                    </FormControl>
                ) : (
                    <TextField
                        size="small"
                        fullWidth
                        value={val}
                        onChange={e => setEditData(p => ({ ...p, [fieldKey]: e.target.value }))}
                        variant="outlined"
                        sx={{
                            mt: 0.2,
                            "& .MuiOutlinedInput-root": {
                                fontSize: 13, fontWeight: 600, color: "#0F172A", borderRadius: "10px", height: "32px", background: "#FFFFFF",
                                "& fieldset": { borderColor: "#C7D2FE" },
                                "&.Mui-focused fieldset": { borderColor: "#4F46E5" },
                                "& input": { padding: "0 10px" },
                            },
                        }}
                    />
                )
            ) : (
                <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: displayVal ? "#0F172A" : "#94A3B8", wordBreak: "break-word" }}>
                    {displayVal || "—"}
                </Typography>
            )}
        </Box>
    );
}

function SectionHeader({ number, title, icon, section, accent = "#4F46E5", editSection, saving, onEdit, onCancel, onSave, readOnly = false }) {
    const isEditing = editSection === section;
    const isSaving = saving === section;
    return (
        <Box sx={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            px: 2.5, py: 1.65,
            borderBottom: "1px solid rgba(203, 213, 225, 0.55)",
        }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.4 }}>
                <Box sx={{
                    width: 34, height: 34, borderRadius: "11px",
                    background: NEU_BG,
                    boxShadow: NEU_RAISED_SM,
                    border: "1px solid rgba(255,255,255,0.8)",
                    color: accent,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 900, flexShrink: 0,
                }}>
                    {icon || number}
                </Box>
                <Box>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#0F172A", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        {title}
                    </Typography>
                </Box>
            </Box>
            {!readOnly && (
                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    {isEditing ? (
                        <>
                            <Box
                                onClick={onCancel}
                                sx={{
                                    display: "flex", alignItems: "center", gap: 0.5, px: 1.5, py: 0.65,
                                    borderRadius: "10px", cursor: "pointer",
                                    background: NEU_BG, boxShadow: NEU_RAISED_SM,
                                    color: "#475569", fontSize: 11.5, fontWeight: 700,
                                    "&:active": { boxShadow: NEU_INSET },
                                }}
                            >
                                <CancelIcon sx={{ fontSize: 13 }} /> Cancel
                            </Box>
                            <Box
                                onClick={() => !isSaving && onSave()}
                                sx={{
                                    display: "flex", alignItems: "center", gap: 0.5, px: 1.75, py: 0.65,
                                    borderRadius: "10px", cursor: isSaving ? "default" : "pointer",
                                    background: `linear-gradient(135deg, ${accent}, ${accent}DD)`,
                                    boxShadow: `4px 4px 10px ${accent}38`,
                                    color: "#fff", fontSize: 11.5, fontWeight: 800,
                                    opacity: isSaving ? 0.7 : 1,
                                    "&:hover": { filter: "brightness(1.06)" },
                                }}
                            >
                                <SaveIcon sx={{ fontSize: 13 }} /> {isSaving ? "Saving…" : "Save"}
                            </Box>
                        </>
                    ) : (
                        <Box
                            onClick={onEdit}
                            sx={{
                                display: "flex", alignItems: "center", gap: 0.55, px: 1.6, py: 0.65,
                                borderRadius: "10px", cursor: "pointer",
                                background: NEU_BG,
                                boxShadow: NEU_RAISED_SM,
                                border: "1px solid rgba(255,255,255,0.8)",
                                color: accent, fontSize: 11.5, fontWeight: 800,
                                transition: "all 0.16s ease",
                                "&:hover": { color: "#FFFFFF", background: accent, boxShadow: `0 4px 12px ${accent}40` },
                            }}
                        >
                            <EditIcon sx={{ fontSize: 13 }} /> Edit
                        </Box>
                    )}
                </Box>
            )}
        </Box>
    );
}

function SectionWrap({ number, title, icon, section, accent = "#4F46E5", editSection, saving, onEdit, onCancel, onSave, readOnly = false, children }) {
    return (
        <Box sx={{
            background: NEU_BG,
            border: "1px solid rgba(255,255,255,0.75)",
            borderRadius: "22px",
            overflow: "hidden",
            boxShadow: NEU_RAISED,
        }}>
            <SectionHeader
                number={number} title={title} icon={icon} section={section} accent={accent}
                editSection={editSection} saving={saving} onEdit={onEdit} onCancel={onCancel} onSave={onSave} readOnly={readOnly}
            />
            <Box sx={{ p: 2.25 }}>{children}</Box>
        </Box>
    );
}

// ─── PROFILE MODAL ────────────────────────────────────────────────────────────
// ─── AI CONFIG SECTION (used inside ProfileModal) ────────────────────────────
function AiConfigSection() {
    const [googleApiKey, setGoogleApiKey] = useState("");
    const [geminiModel, setGeminiModel] = useState("gemini-1.5-flash");
    const [openaiKey, setOpenaiKey] = useState("");
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });
    const [showGoogle, setShowGoogle] = useState(false);
    const [showOpenai, setShowOpenai] = useState(false);

    useEffect(() => {
        API.get("/api/user-ai-config")
            .then(r => {
                setGeminiModel(r.data?.aiGeminiModel || "gemini-1.5-flash");
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            const payload = { aiGeminiModel: geminiModel };
            if (googleApiKey) payload.aiGoogleApiKey = googleApiKey;
            if (openaiKey) payload.aiOpenaiKey = openaiKey;
            await API.put("/api/user-ai-config", payload);
            setSnack({ open: true, msg: "AI configuration saved successfully!", severity: "success" });
            setGoogleApiKey(""); setOpenaiKey("");
        } catch {
            setSnack({ open: true, msg: "Failed to save. Please try again.", severity: "error" });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}><Box sx={{ width: 28, height: 28, border: "3px solid #E2E8F0", borderTopColor: "#2563EB", borderRadius: "50%", animation: "spin 0.7s linear infinite", "@keyframes spin": { "100%": { transform: "rotate(360deg)" } } }} /></Box>;

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {/* Info banner */}
            <Box sx={{ background: "linear-gradient(135deg,#EFF6FF,#F0FDF4)", border: "1px solid #BFDBFE", borderRadius: "12px", p: 2.5, display: "flex", gap: 2, alignItems: "flex-start" }}>
                <Box sx={{ fontSize: 22, flexShrink: 0 }}>🤖</Box>
                <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1E40AF", mb: 0.5 }}>User-Level AI Configuration</Typography>
                    <Typography sx={{ fontSize: 12, color: "#64748B", lineHeight: 1.6 }}>
                        These API keys are stored securely for your account only. All AI features (Ask BizCore AI, enrichment, scoring) will use your personal keys. Keys are never shared with other users.
                    </Typography>
                </Box>
            </Box>

            {/* Google / Gemini */}
            <Box sx={{ background: "#fff", border: "1px solid #E8EDF5", borderRadius: "14px", p: 3, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                    <Box sx={{ width: 28, height: 28, borderRadius: "8px", background: "#FEF9C3", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>✨</Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }}>Google Gemini API Key</Typography>
                </Box>
                <Box sx={{ position: "relative", mb: 1.5 }}>
                    <input
                        type={showGoogle ? "text" : "password"}
                        placeholder="Enter your Google API key (AIza...)"
                        value={googleApiKey}
                        onChange={e => setGoogleApiKey(e.target.value)}
                        style={{ width: "100%", boxSizing: "border-box", fontSize: 13, padding: "10px 40px 10px 12px", border: "1.5px solid #E2E8F0", borderRadius: 10, outline: "none", fontFamily: "monospace", background: "#F8FAFC" }}
                    />
                    <button onClick={() => setShowGoogle(p => !p)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94A3B8", fontSize: 12 }}>
                        {showGoogle ? "Hide" : "Show"}
                    </button>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Typography sx={{ fontSize: 12, color: "#64748B" }}>Model:</Typography>
                    <select value={geminiModel} onChange={e => setGeminiModel(e.target.value)}
                        style={{ fontSize: 12, padding: "5px 8px", border: "1.5px solid #E2E8F0", borderRadius: 8, background: "#F8FAFC", color: "#1E293B", outline: "none", cursor: "pointer" }}>
                        <option value="gemini-1.5-flash">gemini-1.5-flash</option>
                        <option value="gemini-1.5-pro">gemini-1.5-pro</option>
                        <option value="gemini-2.0-flash">gemini-2.0-flash</option>
                        <option value="gemini-pro">gemini-pro</option>
                    </select>
                </Box>
                <Typography sx={{ fontSize: 11, color: "#94A3B8", mt: 1 }}>
                    Get your key at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: "#2563EB" }}>Google AI Studio</a>
                </Typography>
            </Box>

            {/* OpenAI */}
            <Box sx={{ background: "#fff", border: "1px solid #E8EDF5", borderRadius: "14px", p: 3, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                    <Box sx={{ width: 28, height: 28, borderRadius: "8px", background: "#DCFCE7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>⚡</Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }}>OpenAI API Key</Typography>
                    <Box sx={{ fontSize: 10, color: "#64748B", background: "#F1F5F9", border: "1px solid #E2E8F0", borderRadius: 4, px: 0.8, py: 0.2, ml: 0.5 }}>Optional</Box>
                </Box>
                <Box sx={{ position: "relative" }}>
                    <input
                        type={showOpenai ? "text" : "password"}
                        placeholder="Enter your OpenAI key (sk-...)"
                        value={openaiKey}
                        onChange={e => setOpenaiKey(e.target.value)}
                        style={{ width: "100%", boxSizing: "border-box", fontSize: 13, padding: "10px 40px 10px 12px", border: "1.5px solid #E2E8F0", borderRadius: 10, outline: "none", fontFamily: "monospace", background: "#F8FAFC" }}
                    />
                    <button onClick={() => setShowOpenai(p => !p)} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94A3B8", fontSize: 12 }}>
                        {showOpenai ? "Hide" : "Show"}
                    </button>
                </Box>
                <Typography sx={{ fontSize: 11, color: "#94A3B8", mt: 1 }}>
                    Get your key at <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer" style={{ color: "#2563EB" }}>OpenAI Platform</a>
                </Typography>
            </Box>

            {/* Save button */}
            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                    onClick={handleSave}
                    disabled={saving || (!googleApiKey && !openaiKey && !geminiModel)}
                    style={{ fontSize: 13, fontWeight: 700, color: "#fff", background: saving ? "#93C5FD" : "#2563EB", border: "none", borderRadius: 10, padding: "10px 24px", cursor: saving ? "not-allowed" : "pointer", transition: "background 0.15s" }}
                >
                    {saving ? "Saving…" : "💾 Save AI Configuration"}
                </button>
            </Box>

            <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(p => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
                <Alert severity={snack.severity} variant="filled" onClose={() => setSnack(p => ({ ...p, open: false }))} sx={{ borderRadius: "10px", fontWeight: 600 }}>{snack.msg}</Alert>
            </Snackbar>
        </Box>
    );
}

export function ProfileModal({ open, onClose }) {
    const [tab, setTab] = useState("personal");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(null);
    const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });
    const [editSection, setEditSection] = useState(null);

    const storedName = getFromStorage("fullname", "");
    const storedEmail = getFromStorage("email", "");
    const storedRole = getFromStorage("roleName", "");
    const storedAccountId = getFromStorage("accountId", "");
    const storedOrgName = getFromStorage("orgName", "");
    const userId = getFromStorage("userId", "");

    const [departmentOptions, setDepartmentOptions] = useState([]);
    const [timezoneOptions, setTimezoneOptions] = useState([]);
    const [currencyList, setCurrencyList] = useState([]);

    const initialTzPref = resolvePreference(null, loadPreferenceFromStorage());

    const [profileData, setProfileData] = useState({
        userId: userId || "",
        firstName: storedName.split(" ")[0] || "",
        lastName: storedName.split(" ").slice(1).join(" ") || "",
        email: storedEmail,
        role: storedRole,
        alias: "",
        title: "",
        mobile: "",
        country: "",
        department: "",
        organization: storedOrgName,
        status: "",
        empPhotoUrl: "",
        createdOn: "",
        lastLogin: "",
        timezone: initialTzPref.timezone || "",
        dateFormat: initialTzPref.dateFormat || "",
        timeFormat: initialTzPref.timeFormat || "",
        language: (() => { try { return localStorage.getItem("crm_gt_lang") || "en"; } catch { return "en"; } })(),
        currency: "",
    });

    const [editData, setEditData] = useState({});

    const displayFullName = `${profileData.firstName} ${profileData.lastName}`.trim() || storedName || "User";
    const initials = displayFullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(w => w[0].toUpperCase())
        .join("") || "U";

    const LANGUAGE_CHOICES = [
        { value: "en", label: "English" },
        { value: "hi", label: "Hindi (हिन्दी)" },
        { value: "mr", label: "Marathi (मराठी)" },
        { value: "gu", label: "Gujarati (ગુજરાતી)" },
        { value: "fr", label: "French (Français)" },
        { value: "de", label: "German (Deutsch)" },
        { value: "es", label: "Spanish (Español)" },
        { value: "ar", label: "Arabic (العربية)" },
    ];

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const [profileRes, orgRes, deptRes, tzPrefRes, tzZonesRes, currRes] = await Promise.allSettled([
                API.get("/api/user-profile"),
                API.get("/api/organizations/switch-list"),
                API.get("/api/department/active").catch(() => API.get("/api/department")),
                timezoneService.getPreferences(),
                timezoneService.getZones(true),
                API.get("/api/currency/master/active"),
            ]);

            const u = profileRes.status === "fulfilled" ? (profileRes.value?.data || {}) : {};
            const orgListRaw = orgRes.status === "fulfilled" ? orgRes.value?.data : [];
            const orgList = Array.isArray(orgListRaw) ? orgListRaw : (orgListRaw?.organizations || orgListRaw?.data || []);
            const matchedOrg = orgList.find(o => String(o.account_id || o.id || o.orgId) === String(storedAccountId)) || orgList[0];
            const dynamicOrgName = matchedOrg?.companyName || matchedOrg?.workspace || matchedOrg?.name || storedOrgName || (storedAccountId ? `Org #${storedAccountId}` : "");

            if (deptRes.status === "fulfilled" && Array.isArray(deptRes.value?.data)) {
                setDepartmentOptions(
                    deptRes.value.data.map(d => d.departmentName || d.description || d.departmentCode).filter(Boolean)
                );
            }

            const serverTzPref = tzPrefRes.status === "fulfilled" ? tzPrefRes.value : null;
            const resolvedTz = resolvePreference(serverTzPref, loadPreferenceFromStorage());

            const zonesRaw = tzZonesRes.status === "fulfilled" && Array.isArray(tzZonesRes.value) && tzZonesRes.value.length > 0
                ? tzZonesRes.value.map(z => z.zoneId || z.id || z).filter(Boolean)
                : getCommonTimeZones();
            const mergedZones = Array.from(new Set([resolvedTz.timezone, ...zonesRaw].filter(Boolean)));
            setTimezoneOptions(mergedZones.map(z => ({ value: z, label: `${z} (${getOffsetLabel(z)})` })));

            const activeCurrencies = currRes.status === "fulfilled" && Array.isArray(currRes.value?.data) ? currRes.value.data : [];
            setCurrencyList(activeCurrencies);
            const baseCurrency = activeCurrencies.find(c => c.isBase || c.baseCurrency) || activeCurrencies[0];
            const currencyText = baseCurrency
                ? `${baseCurrency.currencyName || baseCurrency.name || baseCurrency.currencyCode} (${baseCurrency.currencySymbol || baseCurrency.symbol || baseCurrency.currencyCode || ""})`
                : "";

            const full = (u.fullName || storedName || "").trim();
            setProfileData(prev => ({
                ...prev,
                userId: u.userId || userId || "",
                firstName: full.split(/\s+/)[0] || prev.firstName,
                lastName: full.split(/\s+/).slice(1).join(" "),
                email: u.email || storedEmail || prev.email,
                role: u.usrGrpName || storedRole || prev.role,
                alias: u.shortName || "",
                mobile: u.mob_no ? String(u.mob_no) : "",
                title: u.title || "",
                country: u.country || "",
                department: u.department || u.departmentCodeString || "",
                organization: dynamicOrgName,
                status: u.status || (u.active === false ? "Inactive" : "Active"),
                empPhotoUrl: u.empPhotoUrl || "",
                createdOn: u.createdate ? new Date(u.createdate).toLocaleDateString() : "",
                lastLogin: u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "",
                timezone: resolvedTz.timezone || prev.timezone,
                dateFormat: resolvedTz.dateFormat || prev.dateFormat,
                timeFormat: resolvedTz.timeFormat || prev.timeFormat,
                language: u.langCode || prev.language,
                currency: currencyText || prev.currency,
            }));
        } catch {
            // graceful empty state from live sources
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            setEditSection(null);
            fetchProfile();
        }
    }, [open]);

    const startEdit = (section) => {
        setEditData({ ...profileData });
        setEditSection(section);
    };

    const cancelEdit = () => setEditSection(null);

    const saveSection = async (section) => {
        setSaving(section);
        try {
            const uid = profileData.userId || userId || localStorage.getItem("userId");

            if (section === "userInfo") {
                if (!uid) throw new Error("No userId");
                const newFull = `${editData.firstName || ""} ${editData.lastName || ""}`.trim();
                await API.put(`/api/manage-users/${uid}/update`, {
                    fullName: newFull,
                    email: editData.email,
                    shortName: editData.alias,
                    title: editData.title,
                    mob_no: editData.mobile ? Number(editData.mobile) : null,
                });
                localStorage.setItem("fullname", newFull);
                if (editData.email) localStorage.setItem("email", editData.email);
                if (editData.alias) localStorage.setItem("shortName", editData.alias);
            } else if (section === "workspace") {
                if (!uid) throw new Error("No userId");
                await API.put(`/api/manage-users/${uid}/update`, {
                    department: editData.department || null,
                    country: editData.country || null,
                });
            } else if (section === "locale") {
                const nextPref = {
                    timezone: editData.timezone,
                    dateFormat: editData.dateFormat,
                    timeFormat: editData.timeFormat,
                    offsetLabel: getOffsetLabel(editData.timezone),
                };
                try { await timezoneService.savePreferences(nextPref); } catch { /* storage persists locally too */ }
                savePreferenceToStorage(nextPref);
                notifyPreferenceChanged();
                if (uid) {
                    await API.put(`/api/manage-users/${uid}/update`, {
                        langCode: editData.language,
                        country: editData.country || null,
                    });
                }
            }

            setProfileData(prev => ({ ...prev, ...editData }));
            setSnack({ open: true, msg: "Profile updated successfully!", severity: "success" });
            setEditSection(null);
        } catch {
            setSnack({ open: true, msg: "Save failed. Please try again.", severity: "error" });
        } finally {
            setSaving(null);
        }
    };

    const TABS = [
        { key: "personal", label: "Personal Settings", icon: <PersonIcon sx={{ fontSize: 15 }} /> },
        { key: "locale", label: "Locale & Preferences", icon: <LanguageIcon sx={{ fontSize: 15 }} /> },
    ];

    const fieldProps = { editSection, editData, setEditData, profileData };
    const sectionProps = (section) => ({
        editSection, saving,
        onEdit: () => startEdit(section),
        onCancel: cancelEdit,
        onSave: () => saveSection(section),
    });

    if (!open) return null;
    return (
        <>
            <Box onClick={onClose} sx={{ position: "fixed", inset: 0, zIndex: 1400, background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(8px)" }} />
            <Box sx={{ position: "fixed", inset: 0, zIndex: 1401, display: "flex", alignItems: "center", justifyContent: "center", p: { xs: 1.5, md: 3 }, pointerEvents: "none" }}>
                <Box
                    onClick={e => e.stopPropagation()}
                    sx={{
                        pointerEvents: "all",
                        background: NEU_BG,
                        borderRadius: "28px",
                        width: 860,
                        maxWidth: "100%",
                        maxHeight: "92vh",
                        overflow: "hidden",
                        border: "1.5px solid rgba(255,255,255,0.8)",
                        boxShadow: "20px 20px 44px rgba(15, 23, 42, 0.35), -10px -10px 30px rgba(255, 255, 255, 0.35)",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    {/* Neumorphic Hero Header */}
                    <Box sx={{ px: { xs: 2.5, md: 3.5 }, pt: 3, pb: 2, borderBottom: "1px solid rgba(203, 213, 225, 0.65)", position: "relative" }}>
                        <IconButton
                            onClick={onClose}
                            sx={{
                                position: "absolute", top: 18, right: 18,
                                width: 36, height: 36, borderRadius: "12px",
                                background: NEU_BG,
                                boxShadow: NEU_RAISED_SM,
                                border: "1px solid rgba(255,255,255,0.8)",
                                color: "#475569",
                                "&:hover": { color: "#DC2626", transform: "scale(1.04)" },
                                "&:active": { boxShadow: NEU_INSET },
                            }}
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>

                        <Box sx={{ display: "flex", alignItems: { xs: "flex-start", sm: "center" }, flexDirection: { xs: "column", sm: "row" }, gap: 2.5 }}>
                            {/* Extruded Neumorphic Avatar Well */}
                            <Box sx={{
                                position: "relative", width: 84, height: 84, borderRadius: "50%",
                                background: NEU_BG,
                                boxShadow: NEU_RAISED,
                                border: "1.5px solid rgba(255,255,255,0.85)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                flexShrink: 0,
                            }}>
                                <Box sx={{
                                    width: 68, height: 68, borderRadius: "50%",
                                    background: "linear-gradient(135deg, #4F46E5 0%, #0EA5E9 55%, #10B981 100%)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 25, fontWeight: 900, color: "#fff",
                                    overflow: "hidden",
                                    boxShadow: "inset 0 2px 6px rgba(0,0,0,0.18)",
                                }}>
                                    {profileData.empPhotoUrl ? <img src={empPhotoUrl(profileData.empPhotoUrl)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : initials}
                                </Box>
                                <Box sx={{
                                    position: "absolute", bottom: 5, right: 5,
                                    width: 14, height: 14, borderRadius: "50%",
                                    background: profileData.status === "Inactive" ? "#94A3B8" : "#10B981",
                                    border: `2.5px solid ${NEU_BG}`,
                                    boxShadow: "0 2px 6px rgba(16,185,129,0.45)",
                                }} />
                            </Box>

                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1, mb: 0.75, pr: 4 }}>
                                    <Typography sx={{ fontSize: { xs: 20, md: 23 }, fontWeight: 900, color: "#0F172A", letterSpacing: "-0.02em" }}>
                                        {displayFullName}
                                    </Typography>
                                    {profileData.role && (
                                        <Box sx={{ px: 1.25, py: 0.3, borderRadius: "9999px", background: NEU_BG, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.8)" }}>
                                            <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#D97706" }}>{profileData.role}</Typography>
                                        </Box>
                                    )}
                                    <Box sx={{ px: 1.25, py: 0.3, borderRadius: "9999px", background: NEU_BG, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.8)" }}>
                                        <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: profileData.status === "Inactive" ? "#64748B" : "#059669" }}>
                                            ● {profileData.status || "Active"}
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* Dynamic Contact & Org Chips */}
                                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25 }}>
                                    {[
                                        profileData.organization ? { icon: <DomainIcon sx={{ fontSize: 13, color: "#4F46E5" }} />, text: profileData.organization } : null,
                                        profileData.email ? { icon: <EmailIcon sx={{ fontSize: 13, color: "#0284C7" }} />, text: profileData.email } : null,
                                        profileData.mobile ? { icon: <PhoneIcon sx={{ fontSize: 13, color: "#059669" }} />, text: profileData.mobile } : null,
                                    ].filter(Boolean).map((item, i) => (
                                        <Box key={i} sx={{
                                            display: "inline-flex", alignItems: "center", gap: 0.65,
                                            px: 1.15, py: 0.45, borderRadius: "10px",
                                            background: "#E6ECF5",
                                            boxShadow: NEU_INSET,
                                        }}>
                                            {item.icon}
                                            <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#334155" }}>{item.text}</Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        </Box>

                        {/* Inset Segmented Neumorphic Tab Track */}
                        <Box sx={{
                            display: "inline-flex", gap: 0.75, mt: 2.25, p: "5px",
                            borderRadius: "16px",
                            background: "#E3EAF4",
                            boxShadow: NEU_INSET,
                        }}>
                            {TABS.map(t => {
                                const active = tab === t.key;
                                return (
                                    <Box
                                        key={t.key}
                                        onClick={() => { setEditSection(null); setTab(t.key); }}
                                        sx={{
                                            display: "flex", alignItems: "center", gap: 0.75,
                                            px: 2, py: 0.85, borderRadius: "12px", cursor: "pointer",
                                            fontSize: 12.5, fontWeight: active ? 800 : 600,
                                            color: active ? "#4F46E5" : "#475569",
                                            background: active ? NEU_BG : "transparent",
                                            boxShadow: active ? NEU_RAISED_SM : "none",
                                            border: active ? "1px solid rgba(255,255,255,0.85)" : "1px solid transparent",
                                            transition: "all 0.18s ease",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {t.icon}
                                        {t.label}
                                    </Box>
                                );
                            })}
                        </Box>
                    </Box>

                    {/* Body */}
                    <Box sx={{ overflow: "auto", flex: 1, p: { xs: 2, md: 3 } }}>
                        {loading && (
                            <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
                                <CircularProgress size={30} sx={{ color: "#4F46E5" }} />
                            </Box>
                        )}

                        {!loading && tab === "personal" && (
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                                <SectionWrap number="1" title="Identity & Contact Information" icon={<PersonIcon sx={{ fontSize: 18 }} />} section="userInfo" accent="#4F46E5" {...sectionProps("userInfo")}>
                                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.6 }}>
                                        <IField label="First Name" fieldKey="firstName" section="userInfo" {...fieldProps} />
                                        <IField label="Last Name" fieldKey="lastName" section="userInfo" {...fieldProps} />
                                        <IField label="Short Name / Alias" fieldKey="alias" section="userInfo" {...fieldProps} />
                                        <IField label="Email Address" fieldKey="email" section="userInfo" {...fieldProps} />
                                        <IField label="Mobile Number" fieldKey="mobile" section="userInfo" {...fieldProps} />
                                        <IField label="Job Title" fieldKey="title" section="userInfo" {...fieldProps} />
                                    </Box>
                                </SectionWrap>

                                <SectionWrap number="2" title="Workspace & Account Metadata" icon={<WorkIcon sx={{ fontSize: 18 }} />} section="workspace" accent="#059669" {...sectionProps("workspace")}>
                                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.6 }}>
                                        <IField label="Organisation" fieldKey="organization" section="workspace" readOnly {...fieldProps} />
                                        <IField label="Role" fieldKey="role" section="workspace" readOnly {...fieldProps} />
                                        <IField label="Department" fieldKey="department" section="workspace" type="select" options={departmentOptions} {...fieldProps} />
                                        <IField label="Country" fieldKey="country" section="workspace" {...fieldProps} />
                                        <IField label="Member Since" fieldKey="createdOn" section="workspace" readOnly {...fieldProps} />
                                        <IField label="Last Login" fieldKey="lastLogin" section="workspace" readOnly {...fieldProps} />
                                    </Box>
                                </SectionWrap>
                            </Box>
                        )}

                        {!loading && tab === "locale" && (
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                                <SectionWrap number="1" title="Regional Format & Time Zone" icon={<LanguageIcon sx={{ fontSize: 18 }} />} section="locale" accent="#0284C7" {...sectionProps("locale")}>
                                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" }, gap: 1.6 }}>
                                        <IField label="Time Zone" fieldKey="timezone" section="locale" type="select" options={timezoneOptions} {...fieldProps} />
                                        <IField label="Country" fieldKey="country" section="locale" {...fieldProps} />
                                        <IField label="Date Format" fieldKey="dateFormat" section="locale" type="select" options={["dd/MM/yyyy", "MM/dd/yyyy", "yyyy-MM-dd", "dd MMM yyyy"]} {...fieldProps} />
                                        <IField label="Time Format" fieldKey="timeFormat" section="locale" type="select" options={[{ value: "12", label: "12 Hours (AM/PM)" }, { value: "24", label: "24 Hours" }]} {...fieldProps} />
                                        <IField label="Interface Language" fieldKey="language" section="locale" type="select" options={LANGUAGE_CHOICES} {...fieldProps} />
                                        <IField label="Workspace Currency" fieldKey="currency" section="locale" readOnly {...fieldProps} />
                                    </Box>
                                    {currencyList.length > 0 && (
                                        <Box sx={{ mt: 2, p: 1.5, borderRadius: "14px", background: "#E6ECF5", boxShadow: NEU_INSET, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0.75 }}>
                                            <Typography sx={{ fontSize: 10.5, fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em", mr: 0.5 }}>
                                                Active Org Currencies:
                                            </Typography>
                                            {currencyList.map((c, idx) => (
                                                <Chip
                                                    key={c.id || idx}
                                                    label={`${c.currencyCode || c.code || c.currencyName} (${c.currencySymbol || c.symbol || ""})`}
                                                    size="small"
                                                    sx={{ background: NEU_BG, boxShadow: NEU_RAISED_SM, fontWeight: 700, fontSize: 10.5, color: "#0F172A", height: 22 }}
                                                />
                                            ))}
                                        </Box>
                                    )}
                                </SectionWrap>
                            </Box>
                        )}
                    </Box>
                </Box>
            </Box>

            <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(p => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
                <Alert severity={snack.severity} variant="filled" onClose={() => setSnack(p => ({ ...p, open: false }))} sx={{ borderRadius: "12px", fontWeight: 700 }}>{snack.msg}</Alert>
            </Snackbar>
        </>
    );
}

// ─── MANAGE USERS MODAL ───────────────────────────────────────────────────────
export function ManageUsersModal({ open, onClose }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const accountId = getFromStorage("accountId", "");
    const initialNewUser = {
        first_name: "",
        last_name: "",
        email: "",
        new_password: "",
        confirm_password: "",
        mob_no: "",
        report_to: "",
        level: "",
        roleMasterId: "",
        department: "",
        isSupplier: false,
        isDealer: false,
        serviceEngineer: false,
        dealerEntityName: "",
        dealerGstNo: "",
        dealerPrincipalCompanyId: "",
        serviceSupervisorId: "",
        serviceFranchiseeId: "",
        serviceBaseLocation: "",
        isDeliveryBoy: false,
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
        identityDoc: ""
    };

    const initialEditUser = {
        first_name: "",
        last_name: "",
        email: "",
        mob_no: "",
        report_to: "",
        level: "",
        roleMasterId: "",
        department: "",
        isSupplier: false,
        isDealer: false,
        serviceEngineer: false,
        dealerEntityName: "",
        dealerGstNo: "",
        dealerPrincipalCompanyId: "",
        serviceSupervisorId: "",
        serviceFranchiseeId: "",
        serviceBaseLocation: "",
        isDeliveryBoy: false,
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
        identityDoc: ""
    };

    const [addDialog, setAddDialog] = useState(false);
    const [newUser, setNewUser] = useState(initialNewUser);
    const [addErrors, setAddErrors] = useState({});
    const [assignOrgDialog, setAssignOrgDialog] = useState({ open: false, user: null });
    const [orgsForAssign, setOrgsForAssign] = useState([]);
    const [selectedOrgForAssign, setSelectedOrgForAssign] = useState("");
    const [assignSaving, setAssignSaving] = useState(false);
    const [assignSuccess, setAssignSuccess] = useState(false);
    const [unauthDialog, setUnauthDialog] = useState(false);
    const [orgTypeDialogUser, setOrgTypeDialogUser] = useState(null);
    const [editUserDialog, setEditUserDialog] = useState({ open: false, user: null });
    const [editUserData, setEditUserData] = useState(initialEditUser);
    const [editErrors, setEditErrors] = useState({});
    const [editSaving, setEditSaving] = useState(false);
    const [toast, setToast] = useState({ open: false, msg: "", severity: "success" });

    const [companyOptions, setCompanyOptions] = useState([]);
    const [companyLoading, setCompanyLoading] = useState(false);

    const notify = (msg, severity = "success") => {
        setToast({ open: true, msg, severity });
    };

    const validateGstin = (val) => {
        if (!val || !val.trim()) return true;
        return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(val.trim());
    };

    const validateEmail = (val) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
    };

    const formInputSx = {
        "& .MuiOutlinedInput-root": {
            fontSize: "13.5px",
            background: "#FFFFFF",
            borderRadius: "9px",
            transition: "all 0.15s ease",
            "& fieldset": { borderColor: "#CBD5E1", borderWidth: "1.2px" },
            "&:hover fieldset": { borderColor: "#94A3B8" },
            "&.Mui-focused fieldset": { borderColor: "#2563EB", borderWidth: "1.5px" },
            "& input": { py: "8.5px", px: "12px" },
            "& input::placeholder": { fontSize: "13px", color: "#94A3B8", opacity: 1 }
        },
        "& .MuiFormHelperText-root": {
            fontSize: "11px",
            mx: 0.5,
            mt: 0.5
        }
    };

    const formSelectSx = {
        fontSize: "13.5px",
        background: "#FFFFFF",
        borderRadius: "9px",
        "& .MuiOutlinedInput-notchedOutline": { borderColor: "#CBD5E1", borderWidth: "1.2px" },
        "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#94A3B8" },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#2563EB", borderWidth: "1.5px" },
        "& .MuiSelect-select": { py: "8.5px", px: "12px" }
    };

    const [roleOptions, setRoleOptions] = useState([]);
    const [levelOptions, setLevelOptions] = useState([]);
    const [departmentOptions, setDepartmentOptions] = useState([]);
    const [addPhotoFile, setAddPhotoFile] = useState(null);
    const [addPhotoPreview, setAddPhotoPreview] = useState(null);
    const [editPhotoFile, setEditPhotoFile] = useState(null);
    const [editPhotoPreview, setEditPhotoPreview] = useState(null);
    const [photoUploading, setPhotoUploading] = useState(false);
    const [userSearch, setUserSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const DEFAULT_ROLES = [
        { id: 1, name: "Admin" },
        { id: 2, name: "User" },
    ];

    const DEFAULT_LEVELS = [
        { id: 1, name: "Level 1" },
        { id: 2, name: "Level 2" },
        { id: 3, name: "Level 3" },
        { id: 4, name: "Level 4" },
        { id: 5, name: "Level 5" }
    ];

    const DEFAULT_DEPARTMENTS = [
        { id: 1, departmentName: "Sales", departmentCode: "DEPT-101" },
        { id: 2, departmentName: "Operations", departmentCode: "DEPT-102" },
        { id: 3, departmentName: "Marketing", departmentCode: "DEPT-103" },
        { id: 4, departmentName: "IT / Tech", departmentCode: "DEPT-104" },
        { id: 5, departmentName: "HR & Admin", departmentCode: "DEPT-105" }
    ];

    const fetchMasterOptions = async () => {
        try {
            let r = await API.get("/RoleMaster/active");
            let data = Array.isArray(r.data) ? r.data : [];
            if (data.length === 0) {
                let r2 = await API.get("/RoleMaster");
                data = Array.isArray(r2.data) ? r2.data : [];
            }
            setRoleOptions(data.length > 0 ? data : DEFAULT_ROLES);
        } catch {
            setRoleOptions(DEFAULT_ROLES);
        }

        try {
            let l = await API.get("/LevelMaster/active");
            let data = Array.isArray(l.data) ? l.data : [];
            if (data.length === 0) {
                let l2 = await API.get("/LevelMaster");
                data = Array.isArray(l2.data) ? l2.data : [];
            }
            setLevelOptions(data.length > 0 ? data : DEFAULT_LEVELS);
        } catch {
            setLevelOptions(DEFAULT_LEVELS);
        }

        try {
            let d = await API.get("/api/department/active");
            let data = Array.isArray(d.data) ? d.data : [];
            if (data.length === 0) {
                let d2 = await API.get("/api/department");
                data = Array.isArray(d2.data) ? d2.data : [];
            }
            setDepartmentOptions(data.length > 0 ? data : DEFAULT_DEPARTMENTS);
        } catch {
            setDepartmentOptions(DEFAULT_DEPARTMENTS);
        }
    };

    const fetchCompanies = async () => {
        setCompanyLoading(true);
        const tryEndpoints = ["/api/organizations/switch-list", "/api/organizations", "/api/manage-users/organizations", "/token/users/sysaccount/sysaccount"];
        let found = [];
        for (const endpoint of tryEndpoints) {
            try {
                const res = await API.get(endpoint);
                const data = res.data || [];
                const list = Array.isArray(data) ? data : (data.organizations || data.accounts || data.data || []);
                if (list.length > 0) {
                    found = list.map(o => ({
                        id: o.account_id || o.id || o.orgId,
                        name: o.companyName || o.workspace || o.name || `Org #${o.account_id || o.id}`
                    })).filter(o => o.id && o.name);
                    break;
                }
            } catch { /* try next */ }
        }
        setCompanyOptions(found);
        setCompanyLoading(false);
    };

    useEffect(() => {
        if (open) {
            fetchMasterOptions();
            fetchCompanies();
        }
    }, [open]);

    const allCompanyOptions = useMemo(() => {
        const list = [...companyOptions];
        const seen = new Set(list.map(c => String(c.id)));
        users.forEach(u => {
            if (u.account?.account_id && !seen.has(String(u.account.account_id))) {
                seen.add(String(u.account.account_id));
                list.push({
                    id: u.account.account_id,
                    name: u.account.companyName || u.account.workspace || `Org #${u.account.account_id}`
                });
            }
        });
        return list;
    }, [companyOptions, users]);

    const getEligibleSupervisors = (excludeUserId = null) => {
        return users.filter(u => {
            const isActive = u.active !== false && u.status !== "DELETED" && u.status !== "DEACTIVATED";
            if (!isActive) return false;
            if (excludeUserId && String(u.userId) === String(excludeUserId)) return false;
            return true;
        });
    };

    const validatePhotoFile = (file) => {
        if (!file) return false;
        const ext = (file.name.split(".").pop() || "").toLowerCase();
        if (!["jpg", "jpeg", "png", "webp"].includes(ext)) {
            alert("Invalid file type. Allowed: JPG, JPEG, PNG, WEBP");
            return false;
        }
        return true;
    };

    const uploadEmployeePhoto = async (userId, file) => {
        if (!userId || !file) return;
        setPhotoUploading(true);
        try {
            const fd = new FormData();
            fd.append("file", file);
            await API.post(`/api/manage-users/${userId}/upload-photo`, fd, { headers: { "Content-Type": "multipart/form-data" } });
        } catch (e) {
            alert(e?.response?.data?.error || "Photo upload failed");
        } finally {
            setPhotoUploading(false);
        }
    };

    const isCurrentUserAdmin = () => {
        const roles = (() => { try { return JSON.parse(localStorage.getItem("roles") || "[]"); } catch { return []; } })();
        const isSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";
        if (isSuperAdmin) return true;
        if (roles.some(r => (r.name || r.roleName || r || "").toString().toUpperCase().includes("ADMIN"))) return true;
        return (localStorage.getItem("roleName") || "").toUpperCase().includes("ADMIN");
    };

    const USER_PERSONA_OVERRIDES_KEY = "surecrm_user_persona_overrides";
    const getPersonaOverrides = () => {
        try { return JSON.parse(localStorage.getItem(USER_PERSONA_OVERRIDES_KEY) || "{}"); } catch { return {}; }
    };
    const savePersonaOverride = (userId, data) => {
        if (!userId) return;
        try {
            const cur = getPersonaOverrides();
            cur[String(userId)] = {
                isSupplier: Boolean(data.isSupplier),
                isDealer: Boolean(data.isDealer),
                serviceEngineer: Boolean(data.serviceEngineer),
                isDeliveryBoy: Boolean(data.isDeliveryBoy),
            };
            localStorage.setItem(USER_PERSONA_OVERRIDES_KEY, JSON.stringify(cur));
        } catch {}
    };

    const isUserSupplier = (u) => {
        const ov = u?.userId != null ? getPersonaOverrides()[String(u.userId)] : null;
        if (ov && typeof ov.isSupplier === "boolean") return ov.isSupplier;
        if (u?.isSupplier === false || u?.isSupplier === "false") return false;
        return Boolean(u?.isSupplier === true || u?.isSupplier === "true" || u?.supplierId != null);
    };
    const isUserDealer = (u) => {
        const ov = u?.userId != null ? getPersonaOverrides()[String(u.userId)] : null;
        if (ov && typeof ov.isDealer === "boolean") return ov.isDealer;
        if (u?.isDealer === false || u?.isDealer === "false") return false;
        return Boolean(u?.isDealer === true || u?.isDealer === "true" || u?.dealerId != null);
    };
    const isUserServiceEngineer = (u) => {
        const ov = u?.userId != null ? getPersonaOverrides()[String(u.userId)] : null;
        if (ov && typeof ov.serviceEngineer === "boolean") return ov.serviceEngineer;
        if (u?.serviceEngineer === false && u?.isServiceUser === false) return false;
        return Boolean(u?.serviceEngineer === true || u?.serviceEngineer === "true" || u?.isServiceUser === true || u?.isServiceUser === "true" || u?.serviceManagementUser === true);
    };
    const isUserDeliveryBoy = (u) => {
        const ov = u?.userId != null ? getPersonaOverrides()[String(u.userId)] : null;
        if (ov && typeof ov.isDeliveryBoy === "boolean") return ov.isDeliveryBoy;
        if (u?.isDeliveryBoy === false || u?.isDeliveryBoy === "false") return false;
        return Boolean(u?.isDeliveryBoy === true || u?.isDeliveryBoy === "true");
    };

    const loadUsers = async () => {
        setLoading(true); setError("");
        try {
            const currentAccId = getFromStorage("accountId", "") || accountId;
            const endpoint = currentAccId
                ? `/api/manage-users/${currentAccId}?_t=${Date.now()}`
                : `/api/manage-users?_t=${Date.now()}`;
            const res = await API.get(endpoint);
            const overrides = getPersonaOverrides();
            const list = (res.data || []).map(u => {
                const ov = u?.userId != null ? overrides[String(u.userId)] : null;
                if (!ov) return u;
                return {
                    ...u,
                    isSupplier: ov.isSupplier,
                    supplierId: ov.isSupplier ? u.supplierId : null,
                    isDealer: ov.isDealer,
                    dealerId: ov.isDealer ? u.dealerId : null,
                    serviceEngineer: ov.serviceEngineer,
                    isServiceUser: ov.serviceEngineer,
                    isDeliveryBoy: ov.isDeliveryBoy,
                    deliveryBoyId: ov.isDeliveryBoy ? u.deliveryBoyId : null,
                };
            });
            setUsers(list);
        } catch (e) {
            setError("Failed to load users. " + (e?.response?.data?.message || ""));
        } finally { setLoading(false); }
    };

    useEffect(() => { if (open) loadUsers(); }, [open]);

    const openAssignOrg = async (user) => {
        setAssignOrgDialog({ open: true, user });
        setSelectedOrgForAssign(user.account?.account_id ? String(user.account.account_id) : "");
        setOrgsForAssign([]);
        const tryEndpoints = ["/api/organizations/switch-list", "/api/organizations", "/api/manage-users/organizations"];
        for (const endpoint of tryEndpoints) {
            try {
                const res = await API.get(endpoint);
                const data = res.data || [];
                const list = Array.isArray(data) ? data : (data.organizations || data.accounts || data.data || []);
                if (list.length > 0) {
                    setOrgsForAssign(list.map(o => ({ id: String(o.account_id || o.id || o.orgId || ""), name: o.companyName || o.workspace || o.name || `Org #${o.account_id || o.id}` })).filter(o => o.id));
                    return;
                }
            } catch { /* try next */ }
        }
        const fromUsers = [];
        const seen = new Set();
        users.forEach(u => {
            if (u.account?.account_id && !seen.has(u.account.account_id)) {
                seen.add(u.account.account_id);
                fromUsers.push({ id: String(u.account.account_id), name: u.account.companyName || u.account.workspace || `Org #${u.account.account_id}` });
            }
        });
        setOrgsForAssign(fromUsers);
    };

    const handleAssignOrg = async () => {
        if (!selectedOrgForAssign || !assignOrgDialog.user) return;
        const orgId = Number(selectedOrgForAssign);
        if (!orgId) { alert("Please select a valid organisation"); return; }
        setAssignSaving(true);
        try {
            const res = await API.put(`/api/manage-users/${assignOrgDialog.user.userId}/assign-org`, { accountId: orgId });
            if (Array.isArray(res?.data?.users)) {
                setUsers(res.data.users);
            }
            setAssignSuccess(true);
            loadUsers();
            window.dispatchEvent(new Event("orgListChanged"));
            setTimeout(() => {
                setAssignSuccess(false);
                setAssignOrgDialog({ open: false, user: null });
                setSelectedOrgForAssign("");
            }, 1800);
        } catch (e) {
            const msg = e?.response?.data?.error || e?.response?.data?.message || "Failed to assign organisation";
            notify(msg, "error");
        } finally {
            setAssignSaving(false);
        }
    };

    const toggleActive = (user) => {
        const path = user.active ? "deactivate" : "activate";
        API.put(`/api/manage-users/${user.userId}/${path}`)
            .then(() => {
                setUsers(p => p.map(u => u.userId === user.userId ? { ...u, active: !u.active } : u));
                notify(`User ${user.active ? "deactivated" : "activated"} successfully`, "success");
            })
            .catch(() => notify("Failed to update user status", "error"));
    };

    const deleteUser = (user) => {
        if (!window.confirm(`Delete user ${user.fullName}? This cannot be undone.`)) return;
        API.delete(`/api/manage-users/${user.userId}`)
            .then(() => {
                setUsers(p => p.filter(u => u.userId !== user.userId));
                notify("User deleted successfully", "success");
            })
            .catch(() => notify("Failed to delete user", "error"));
    };

    const openEditUser = (user) => {
        const nameParts = (user.fullName || "").split(" ");
        setEditUserData({
            ...initialEditUser,
            first_name: nameParts[0] || "",
            last_name: nameParts.slice(1).join(" ") || "",
            email: user.email || "",
            mob_no: user.mob_no ? String(user.mob_no) : "",
            report_to: user.report_to || user.reportTo ? String(user.report_to || user.reportTo) : "",
            level: user.level || "",
            roleMasterId: user.roleMasterId != null ? String(user.roleMasterId) : "",
            department: user.department || "",
            isSupplier: false,
            isDealer: false,
            serviceEngineer: false,
            isDeliveryBoy: false,
        });
        setEditErrors({});
        setEditPhotoFile(null);
        setEditPhotoPreview(null);
        setEditUserDialog({ open: true, user });
    };

    const handleEditUser = async () => {
        if (!editUserDialog.user) return;
        const errs = {};
        if (!editUserData.first_name?.trim()) errs.first_name = "First name is required";
        if (!editUserData.email?.trim()) {
            errs.email = "Email is required";
        } else if (!validateEmail(editUserData.email)) {
            errs.email = "Invalid email format";
        }

        if (Object.keys(errs).length > 0) {
            setEditErrors(errs);
            notify("Please correct highlighted fields before submitting", "error");
            return;
        }

        setEditErrors({});
        setEditSaving(true);
        try {
            const payload = {
                fullName: `${editUserData.first_name} ${editUserData.last_name}`.trim(),
                email: editUserData.email.trim(),
                mob_no: editUserData.mob_no ? Number(editUserData.mob_no) : null,
                report_to: editUserData.report_to ? Number(editUserData.report_to) : null,
                reportTo: editUserData.report_to ? Number(editUserData.report_to) : null,
                level: editUserData.level || null,
                roleMasterId: editUserData.roleMasterId ? Number(editUserData.roleMasterId) : null,
                department: editUserData.department || null,
                isSupplier: false,
                supplierId: null,
                isDealer: false,
                dealerId: null,
                serviceEngineer: false,
                isServiceUser: false,
                isDeliveryBoy: false,
                deliveryBoyId: null,
            };

            await API.put(`/api/manage-users/${editUserDialog.user.userId}/update`, payload);
            window.dispatchEvent(new Event("userRolesUpdated"));

            if (editPhotoFile) {
                await uploadEmployeePhoto(editUserDialog.user.userId, editPhotoFile);
            }
            notify("User updated successfully!", "success");
            setEditUserDialog({ open: false, user: null });
            setEditPhotoFile(null);
            setEditPhotoPreview(null);
            loadUsers();
        } catch (e) {
            notify(e?.response?.data?.message || "Failed to update user", "error");
        } finally {
            setEditSaving(false);
        }
    };

    const openAddDialog = () => {
        if (!isCurrentUserAdmin()) { setUnauthDialog(true); return; }
        setNewUser({ ...initialNewUser });
        setAddErrors({});
        setAddPhotoFile(null);
        setAddPhotoPreview(null);
        setShowPassword(false);
        setShowConfirmPassword(false);
        setAddDialog(true);
    };

    const handleAddUser = () => {
        const errs = {};
        if (!newUser.first_name?.trim()) errs.first_name = "First name is required";
        if (!newUser.email?.trim()) {
            errs.email = "Email is required";
        } else if (!validateEmail(newUser.email)) {
            errs.email = "Invalid email format";
        }
        if (!newUser.new_password) {
            errs.new_password = "Password is required";
        }
        if (!newUser.confirm_password) {
            errs.confirm_password = "Confirm password is required";
        } else if (newUser.new_password !== newUser.confirm_password) {
            errs.confirm_password = "Passwords do not match";
        }

        if (Object.keys(errs).length > 0) {
            setAddErrors(errs);
            notify("Please correct highlighted fields before submitting", "error");
            return;
        }

        setAddErrors({});
        setSaving(true);
        const activeAccountId = getFromStorage("accountId", "") || accountId;
        const payload = {
            account_id: activeAccountId ? Number(activeAccountId) : null,
            accountId: activeAccountId ? Number(activeAccountId) : null,
            first_name: newUser.first_name.trim(),
            last_name: (newUser.last_name || "").trim(),
            email: newUser.email.trim(),
            new_password: newUser.new_password,
            confirm_password: newUser.confirm_password,
            mob_no: newUser.mob_no ? Number(newUser.mob_no) : null,
            report_to: newUser.report_to ? Number(newUser.report_to) : null,
            reportTo: newUser.report_to ? Number(newUser.report_to) : null,
            level: newUser.level || null,
            roleMasterId: newUser.roleMasterId ? Number(newUser.roleMasterId) : null,
            department: newUser.department || null,
            isSupplier: false,
            isDealer: false,
            serviceEngineer: false,
            isServiceUser: false,
            isDeliveryBoy: false,
        };

        API.post("/api/addOneAppUser", payload)
            .then(async (res) => {
                const newUserId = res?.data?.userId;
                window.dispatchEvent(new Event("userRolesUpdated"));
                if (addPhotoFile && newUserId) {
                    await uploadEmployeePhoto(newUserId, addPhotoFile);
                }
                notify("User added successfully!", "success");
                setAddDialog(false);
                setNewUser({ ...initialNewUser });
                setAddErrors({});
                setAddPhotoFile(null);
                setAddPhotoPreview(null);
                loadUsers();
            })
            .catch(e => notify(e?.response?.data?.message || "Failed to add user", "error"))
            .finally(() => setSaving(false));
    };

    if (!open) return null;

    const currentOrgLabel = getFromStorage("orgName", "") || (accountId ? `Org #${accountId}` : "Workspace");
    const uQuery = userSearch.trim().toLowerCase();
    const filteredUsers = users.filter(u => {
        if (statusFilter === "active" && !u.active) return false;
        if (statusFilter === "inactive" && u.active) return false;
        if (!uQuery) return true;
        const rName = u.roleMasterName || (u.roleMasterId != null ? roleOptions.find(r => String(r.id) === String(u.roleMasterId))?.name : "") || "";
        return (
            (u.fullName || "").toLowerCase().includes(uQuery) ||
            (u.email || "").toLowerCase().includes(uQuery) ||
            (u.usrGrpName || "").toLowerCase().includes(uQuery) ||
            (u.department || "").toLowerCase().includes(uQuery) ||
            rName.toLowerCase().includes(uQuery)
        );
    });
    const activeUsersCount = users.filter(u => u.active).length;
    const adminUsersCount = users.filter(u => (u.usrGrpName || "").toUpperCase().includes("ADMIN")).length;

    const AVATAR_GRADIENTS = [
        "linear-gradient(135deg, #4F46E5, #7C3AED)",
        "linear-gradient(135deg, #0284C7, #06B6D4)",
        "linear-gradient(135deg, #059669, #10B981)",
        "linear-gradient(135deg, #D97706, #F59E0B)",
        "linear-gradient(135deg, #DB2777, #EC4899)",
    ];

    return (
        <>
            <Box onClick={onClose} sx={{ position: "fixed", inset: 0, zIndex: 1400, background: "rgba(15, 23, 42, 0.58)", backdropFilter: "blur(8px)" }} />
            <Box sx={{ position: "fixed", inset: 0, zIndex: 1401, display: "flex", alignItems: "center", justifyContent: "center", p: { xs: 1.5, md: 3 }, pointerEvents: "none" }}>
                <Box onClick={e => e.stopPropagation()} sx={{ pointerEvents: "all", background: "#F4F7FC", borderRadius: "24px", width: 1000, maxWidth: "100%", maxHeight: "90vh", overflow: "hidden", boxShadow: "0 32px 90px rgba(15, 23, 42, 0.30)", border: "1px solid rgba(255,255,255,0.65)", display: "flex", flexDirection: "column" }}>
                    {/* Luminous Aurora Header */}
                    <Box sx={{ background: "linear-gradient(125deg, #DBEAFE 0%, #EEF2FF 50%, #D1FAE5 100%)", px: { xs: 2.5, md: 3.5 }, py: 2.25, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, borderBottom: "2px solid transparent", borderImage: "linear-gradient(90deg, #0284C7, #4F46E5, #10B981) 1" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.6 }}>
                            <Box sx={{ width: 42, height: 42, borderRadius: "13px", background: "linear-gradient(135deg, #4F46E5 0%, #0EA5E9 100%)", boxShadow: "0 6px 16px rgba(79, 70, 229, 0.28)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <ManageAccountsIcon sx={{ color: "#fff", fontSize: 22 }} />
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 18, fontWeight: 900, color: "#0F172A", letterSpacing: "-0.015em" }}>Manage Users</Typography>
                                <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#475569" }}>
                                    {currentOrgLabel} · {users.length} {users.length === 1 ? "Member" : "Members"}
                                </Typography>
                            </Box>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                            <Button
                                size="small"
                                startIcon={<AddIcon />}
                                variant="contained"
                                onClick={openAddDialog}
                                sx={{
                                    textTransform: "none",
                                    background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
                                    borderRadius: "9999px",
                                    fontSize: 12.5, fontWeight: 800, color: "#fff", px: 2.2, py: 0.75,
                                    boxShadow: "0 6px 16px rgba(79, 70, 229, 0.30)",
                                    "&:hover": { background: "linear-gradient(135deg, #4338CA 0%, #6D28D9 100%)", transform: "translateY(-1px)" },
                                }}
                            >
                                Add User
                            </Button>
                            <IconButton onClick={onClose} sx={{ width: 34, height: 34, borderRadius: "10px", color: "#334155", background: "rgba(255,255,255,0.85)", border: "1px solid rgba(15,23,42,0.08)", "&:hover": { color: "#DC2626", background: "#FEE2E2" } }}>
                                <CloseIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                        </Box>
                    </Box>

                    {/* Body */}
                    <Box sx={{ overflow: "auto", flex: 1, p: { xs: 2, md: 3 } }}>
                        {/* Live KPI Strip + Search & Filter */}
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mb: 2.25 }}>
                            <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                                {[
                                    { label: "Total", count: users.length, color: "#4F46E5", bg: "#EEF2FF", border: "#C7D2FE" },
                                    { label: "Active", count: activeUsersCount, color: "#059669", bg: "#ECFDF5", border: "#A7F3D0" },
                                    { label: "Admins", count: adminUsersCount, color: "#D97706", bg: "#FFFBEB", border: "#FDE68A" },
                                ].map(stat => (
                                    <Box key={stat.label} sx={{
                                        display: "inline-flex", alignItems: "center", gap: 0.85,
                                        px: 1.4, py: 0.7, borderRadius: "12px",
                                        background: `linear-gradient(125deg, ${stat.bg}, #FFFFFF)`,
                                        border: `1px solid ${stat.border}`,
                                        boxShadow: "0 2px 6px rgba(15,23,42,0.03)",
                                    }}>
                                        <Box sx={{ width: 7, height: 7, borderRadius: "50%", background: stat.color }} />
                                        <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#475569" }}>{stat.label}</Typography>
                                        <Typography sx={{ fontSize: 13, fontWeight: 900, color: stat.color, fontVariantNumeric: "tabular-nums" }}>{stat.count}</Typography>
                                    </Box>
                                ))}
                            </Box>

                            <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1, flex: { xs: "1 1 100%", md: "0 1 auto" } }}>
                                <TextField
                                    size="small"
                                    placeholder="Search users, email, role..."
                                    value={userSearch}
                                    onChange={e => setUserSearch(e.target.value)}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 16, color: "#4F46E5" }} /></InputAdornment>,
                                        endAdornment: userSearch ? (
                                            <InputAdornment position="end">
                                                <IconButton size="small" onClick={() => setUserSearch("")}><CloseIcon sx={{ fontSize: 13 }} /></IconButton>
                                            </InputAdornment>
                                        ) : null,
                                    }}
                                    sx={{
                                        minWidth: { xs: "100%", sm: 230 },
                                        "& .MuiOutlinedInput-root": {
                                            borderRadius: "9999px", background: "#FFFFFF", fontSize: 12.5, height: 36,
                                            "& fieldset": { borderColor: "#CBD5E1" },
                                            "&.Mui-focused fieldset": { borderColor: "#4F46E5" },
                                        },
                                    }}
                                />
                                <Box sx={{ display: "inline-flex", p: "3px", borderRadius: "9999px", background: "#E2E8F0", gap: 0.35 }}>
                                    {[
                                        { key: "all", label: "All" },
                                        { key: "active", label: "Active" },
                                        { key: "inactive", label: "Inactive" },
                                    ].map(f => {
                                        const act = statusFilter === f.key;
                                        return (
                                            <Box
                                                key={f.key}
                                                onClick={() => setStatusFilter(f.key)}
                                                sx={{
                                                    px: 1.25, py: 0.45, borderRadius: "9999px", cursor: "pointer",
                                                    fontSize: 11.5, fontWeight: act ? 800 : 600,
                                                    background: act ? "#FFFFFF" : "transparent",
                                                    color: act ? "#4F46E5" : "#475569",
                                                    boxShadow: act ? "0 1px 4px rgba(15,23,42,0.1)" : "none",
                                                    transition: "all 0.15s",
                                                }}
                                            >
                                                {f.label}
                                            </Box>
                                        );
                                    })}
                                </Box>
                            </Box>
                        </Box>

                        {loading && (
                            <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                                <CircularProgress size={28} sx={{ color: "#4F46E5" }} />
                            </Box>
                        )}
                        {error && (
                            <Box sx={{ p: 2, background: "#FEF2F2", borderRadius: "12px", border: "1px solid #FECACA", mb: 2 }}>
                                <Typography sx={{ color: "#DC2626", fontSize: 13 }}>{error}</Typography>
                            </Box>
                        )}
                        {!loading && !error && (
                            <Box sx={{ background: "#FFFFFF", borderRadius: "18px", overflow: "hidden", border: "1px solid #E2E8F0", boxShadow: "0 6px 24px -8px rgba(15, 23, 42, 0.08)" }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ background: "linear-gradient(90deg, #F8FAFF 0%, #F1F5F9 100%)", "& th": { fontSize: 10.5, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.07em", py: 1.6, borderBottom: "1px solid #E2E8F0" } }}>
                                            <TableCell>Member</TableCell>
                                            <TableCell>Contact</TableCell>
                                            <TableCell>Role & Organisation</TableCell>
                                            <TableCell>Status</TableCell>
                                            <TableCell align="center">Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredUsers.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={5} sx={{ textAlign: "center", py: 5, color: "#64748B", fontSize: 13 }}>
                                                    {users.length === 0 ? "No users found in this organisation." : `No users matching "${userSearch || statusFilter}".`}
                                                </TableCell>
                                            </TableRow>
                                        )}
                                        {filteredUsers.map((u, i) => {
                                            const initials = (u.fullName || u.email || "U").trim().split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("") || "U";
                                            const orgName = u.account?.companyName || u.account?.workspace || (u.account ? `Org #${u.account.account_id}` : currentOrgLabel);
                                            const assignedRoleName = u.roleMasterName || (u.roleMasterId != null ? roleOptions.find(r => String(r.id) === String(u.roleMasterId))?.name : "");
                                            const isAdminRole = (u.usrGrpName || "").toUpperCase().includes("ADMIN");
                                            return (
                                                <TableRow key={u.userId || i} sx={{ transition: "background 0.15s", "&:hover": { background: "#F8FAFF" }, "& td": { py: 1.4, fontSize: 13, borderBottom: "1px solid #F1F5F9" } }}>
                                                    <TableCell>
                                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.4 }}>
                                                            <Box sx={{ position: "relative", flexShrink: 0 }}>
                                                                <Box sx={{ width: 38, height: 38, borderRadius: "50%", background: AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff", overflow: "hidden", boxShadow: "0 3px 8px rgba(15,23,42,0.12)" }}>
                                                                    {u.empPhotoUrl ? <img src={empPhotoUrl(u.empPhotoUrl)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : initials}
                                                                </Box>
                                                                <Box sx={{ position: "absolute", bottom: 0, right: 0, width: 10, height: 10, borderRadius: "50%", background: u.active ? "#10B981" : "#94A3B8", border: "2px solid #FFFFFF" }} />
                                                            </Box>
                                                            <Box>
                                                                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                                                                    <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>{u.fullName || "—"}</Typography>
                                                                    <Box sx={{ px: 0.7, py: 0.1, borderRadius: "6px", background: "#F1F5F9", fontSize: 10, fontWeight: 700, color: "#64748B", fontFamily: "monospace" }}>#{u.userId}</Box>
                                                                </Box>
                                                                {(u.department || u.level) && (
                                                                    <Typography sx={{ fontSize: 11, color: "#64748B", mt: 0.2 }}>
                                                                        {[u.department, u.level].filter(Boolean).join(" · ")}
                                                                    </Typography>
                                                                )}
                                                            </Box>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography sx={{ color: "#2563EB", fontSize: 12.5, fontWeight: 600 }}>{u.email}</Typography>
                                                        {u.mob_no && <Typography sx={{ fontSize: 11, color: "#64748B", mt: 0.2 }}>{u.mob_no}</Typography>}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.6, flexWrap: "wrap" }}>
                                                            <Chip
                                                                label={u.usrGrpName || "User"}
                                                                size="small"
                                                                sx={{
                                                                    background: isAdminRole ? "#FEF3C7" : "#EFF6FF",
                                                                    color: isAdminRole ? "#B45309" : "#1D4ED8",
                                                                    border: `1px solid ${isAdminRole ? "#FDE68A" : "#BFDBFE"}`,
                                                                    fontWeight: 800, fontSize: 10.5, height: 21,
                                                                }}
                                                            />
                                                            {assignedRoleName && (
                                                                <Chip label={assignedRoleName} size="small" sx={{ background: "#F5F3FF", color: "#6D28D9", border: "1px solid #DDD6FE", fontWeight: 700, fontSize: 10, height: 21 }} />
                                                            )}
                                                            <Chip label={orgName} size="small" sx={{ background: "#ECFDF5", color: "#047857", border: "1px solid #A7F3D0", fontWeight: 700, fontSize: 10, height: 21 }} />
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={u.active ? "● Active" : "Inactive"}
                                                            size="small"
                                                            sx={{
                                                                background: u.active ? "#DCFCE7" : "#F1F5F9",
                                                                color: u.active ? "#15803D" : "#64748B",
                                                                border: `1px solid ${u.active ? "#86EFAC" : "#E2E8F0"}`,
                                                                fontWeight: 800, fontSize: 10.5, height: 22,
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Box sx={{ display: "flex", gap: 0.75, justifyContent: "center" }}>
                                                            <Tooltip title="Assign Organisation">
                                                                <IconButton size="small" onClick={() => openAssignOrg(u)} sx={{ width: 30, height: 30, borderRadius: "9px", color: "#7C3AED", background: "#F5F3FF", border: "1px solid #DDD6FE", "&:hover": { background: "#7C3AED", color: "#fff" } }}>
                                                                    <WorkIcon sx={{ fontSize: 14 }} />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="Edit User">
                                                                <IconButton size="small" onClick={() => openEditUser(u)} sx={{ width: 30, height: 30, borderRadius: "9px", color: "#0284C7", background: "#E0F2FE", border: "1px solid #BAE6FD", "&:hover": { background: "#0284C7", color: "#fff" } }}>
                                                                    <EditIcon sx={{ fontSize: 14 }} />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title={u.active ? "Deactivate User" : "Activate User"}>
                                                                <IconButton size="small" onClick={() => toggleActive(u)} sx={{ width: 30, height: 30, borderRadius: "9px", color: u.active ? "#D97706" : "#059669", background: u.active ? "#FFFBEB" : "#ECFDF5", border: `1px solid ${u.active ? "#FDE68A" : "#A7F3D0"}`, "&:hover": { background: u.active ? "#D97706" : "#059669", color: "#fff" } }}>
                                                                    {u.active ? <BlockIcon sx={{ fontSize: 14 }} /> : <CheckCircleIcon sx={{ fontSize: 14 }} />}
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="Delete User">
                                                                <IconButton size="small" onClick={() => deleteUser(u)} sx={{ width: 30, height: 30, borderRadius: "9px", color: "#DC2626", background: "#FEF2F2", border: "1px solid #FECACA", "&:hover": { background: "#DC2626", color: "#fff" } }}>
                                                                    <DeleteIcon sx={{ fontSize: 14 }} />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Box>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </Box>
                        )}
                    </Box>
                </Box>
            </Box>

            {/* Assign Org Dialog (Redesigned) */}
            <Dialog open={assignOrgDialog.open} onClose={() => { if (!assignSaving && !assignSuccess) { setAssignOrgDialog({ open: false, user: null }); setSelectedOrgForAssign(""); setAssignSuccess(false); } }} maxWidth="xs" fullWidth sx={{ zIndex: 9999 }} PaperProps={{ sx: { borderRadius: "20px", overflow: "hidden", boxShadow: "0 24px 64px rgba(15,23,42,0.24)" } }}>
                <Box sx={{ background: "linear-gradient(125deg, #EEF2FF 0%, #F5F3FF 55%, #E0F2FE 100%)", px: 2.75, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #DDD6FE" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                        <Box sx={{ width: 34, height: 34, borderRadius: "10px", background: "linear-gradient(135deg, #4F46E5, #7C3AED)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(79,70,229,0.28)" }}>
                            <DomainAddIcon sx={{ color: "#fff", fontSize: 18 }} />
                        </Box>
                        <Box>
                            <Typography sx={{ fontSize: 15.5, fontWeight: 900, color: "#0F172A", lineHeight: 1.2 }}>Assign Organisation</Typography>
                            <Typography sx={{ fontSize: 11, color: "#475569" }}>Grant cross-organisation workspace access</Typography>
                        </Box>
                    </Box>
                    <IconButton onClick={() => { setAssignOrgDialog({ open: false, user: null }); setSelectedOrgForAssign(""); setAssignSuccess(false); }} sx={{ width: 30, height: 30, borderRadius: "9px", color: "#334155", background: "rgba(255,255,255,0.8)", "&:hover": { color: "#DC2626", background: "#FEE2E2" } }}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </Box>

                {assignSuccess ? (
                    <Box sx={{ py: 5, px: 3, display: "flex", flexDirection: "column", alignItems: "center", gap: 1.5, background: "#FAFBFD" }}>
                        <Box sx={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg, #10B981, #059669)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(16, 185, 129, 0.35)" }}>
                            <Typography sx={{ fontSize: 32, lineHeight: 1, color: "#fff", fontWeight: 900 }}>✓</Typography>
                        </Box>
                        <Typography sx={{ fontSize: 16.5, fontWeight: 900, color: "#0F172A" }}>Organisation Assigned!</Typography>
                        <Typography sx={{ fontSize: 12.5, color: "#475569", textAlign: "center" }}>
                            <strong>{assignOrgDialog.user?.fullName}</strong> now has access in <strong>{orgsForAssign.find(o => o.id === selectedOrgForAssign)?.name || "Organisation"}</strong> while keeping current workspace access.
                        </Typography>
                    </Box>
                ) : (
                    <>
                        <DialogContent sx={{ p: 2.75, background: "#FAFBFD" }}>
                            {/* User Preview Card */}
                            <Box sx={{
                                display: "flex", alignItems: "center", gap: 1.4, p: 1.5, mb: 2,
                                borderRadius: "14px",
                                background: "linear-gradient(125deg, #EEF2FF 0%, #FFFFFF 60%, #F5F3FF 100%)",
                                border: "1px solid #C7D2FE",
                            }}>
                                <Box sx={{ width: 40, height: 40, borderRadius: "50%", background: "linear-gradient(135deg, #4F46E5, #7C3AED)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 14, flexShrink: 0 }}>
                                    {(assignOrgDialog.user?.fullName || "U").charAt(0).toUpperCase()}
                                </Box>
                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                    <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0F172A" }}>{assignOrgDialog.user?.fullName}</Typography>
                                    <Typography sx={{ fontSize: 11, color: "#64748B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{assignOrgDialog.user?.email}</Typography>
                                </Box>
                            </Box>

                            <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#475569", textTransform: "uppercase", letterSpacing: "0.06em", mb: 0.75 }}>
                                Target Organisation
                            </Typography>
                            <FormControl fullWidth size="small">
                                <Select value={selectedOrgForAssign} onChange={e => setSelectedOrgForAssign(e.target.value)} sx={formSelectSx} displayEmpty MenuProps={{ disablePortal: false, sx: { zIndex: 99999 }, PaperProps: { sx: { zIndex: 99999, maxHeight: 220 } } }}>
                                    <MenuItem value="" disabled sx={{ fontSize: 13, color: "#94A3B8" }}>
                                        {orgsForAssign.length === 0 ? "No additional organisations available" : "Choose organisation"}
                                    </MenuItem>
                                    {orgsForAssign.map(o => (
                                        <MenuItem key={o.id} value={o.id} sx={{ fontSize: 13 }}>
                                            {o.name} (ID: {o.id})
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            {orgsForAssign.length === 0 && (
                                <Box sx={{ mt: 1.25, p: 1.25, borderRadius: "10px", background: "#EFF6FF", border: "1px solid #BFDBFE" }}>
                                    <Typography sx={{ fontSize: 11.5, color: "#1E40AF", fontWeight: 600 }}>
                                        Create another organisation under Org Settings to copy users across workspaces.
                                    </Typography>
                                </Box>
                            )}
                        </DialogContent>
                        <DialogActions sx={{ px: 2.75, py: 2, background: "#FFFFFF", borderTop: "1px solid #E2E8F0", gap: 1.25 }}>
                            <Button onClick={() => { setAssignOrgDialog({ open: false, user: null }); setSelectedOrgForAssign(""); }} variant="outlined" sx={{ textTransform: "none", borderRadius: "9999px", borderColor: "#CBD5E1", color: "#475569", fontWeight: 700, px: 2.2 }}>Cancel</Button>
                            <Button onClick={handleAssignOrg} disabled={assignSaving || !selectedOrgForAssign} variant="contained" sx={{ textTransform: "none", borderRadius: "9999px", background: "linear-gradient(135deg, #4F46E5, #7C3AED)", fontWeight: 800, px: 2.8, boxShadow: "0 4px 12px rgba(79,70,229,0.28)" }}>
                                {assignSaving ? "Assigning…" : "Assign Access"}
                            </Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>

            {/* Add User Dialog (Section 3 Removed — Clean 2-Section Layout) */}
            <Dialog
                open={addDialog}
                onClose={() => setAddDialog(false)}
                maxWidth="md"
                fullWidth
                sx={{ zIndex: 9999 }}
                PaperProps={{
                    sx: {
                        borderRadius: "22px",
                        maxWidth: { xs: "95vw", sm: "740px" },
                        maxHeight: "88vh",
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        boxShadow: "0 28px 64px -12px rgba(15, 23, 42, 0.28)"
                    }
                }}
            >
                <Box sx={{
                    px: { xs: 2.5, sm: 3 },
                    py: 2.25,
                    background: "linear-gradient(125deg, #DBEAFE 0%, #EEF2FF 52%, #D1FAE5 100%)",
                    borderBottom: "2px solid transparent",
                    borderImage: "linear-gradient(90deg, #0284C7, #4F46E5, #10B981) 1",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexShrink: 0,
                }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.6 }}>
                        <Box sx={{
                            width: 42, height: 42, borderRadius: "13px",
                            background: "linear-gradient(135deg, #4F46E5, #0EA5E9)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            boxShadow: "0 6px 16px rgba(79, 70, 229, 0.28)"
                        }}>
                            <PersonAddAlt1Icon sx={{ color: "#FFFFFF", fontSize: 22 }} />
                        </Box>
                        <Box>
                            <Typography sx={{ fontSize: 17.5, fontWeight: 900, color: "#0F172A", letterSpacing: "-0.015em" }}>Add New User</Typography>
                            <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#475569", mt: 0.15 }}>Create a workspace account and assign role & team mapping.</Typography>
                        </Box>
                    </Box>
                    <IconButton size="small" onClick={() => setAddDialog(false)} sx={{ width: 34, height: 34, borderRadius: "10px", color: "#334155", background: "rgba(255,255,255,0.85)", border: "1px solid rgba(15,23,42,0.08)", "&:hover": { background: "#FEE2E2", color: "#DC2626" } }}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </Box>

                <DialogContent sx={{ p: { xs: 2.25, sm: 3 }, background: "#F4F7FC", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 2.5 }}>
                    {/* Section 1: Identity & Contact */}
                    <Box sx={{
                        background: "linear-gradient(125deg, rgba(2,132,199,0.06) 0%, #FFFFFF 55%, rgba(56,189,248,0.08) 100%)",
                        p: { xs: 2, sm: 2.5 },
                        borderRadius: "18px",
                        border: "1px solid #BAE6FD",
                        borderLeft: "4.5px solid #0284C7",
                        boxShadow: "0 4px 16px rgba(2, 132, 199, 0.06)"
                    }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2, pb: 1.2, borderBottom: "1px solid #E0F2FE" }}>
                            <Box sx={{ width: 30, height: 30, borderRadius: "9px", background: "#E0F2FE", color: "#0284C7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <PersonIcon sx={{ fontSize: 17 }} />
                            </Box>
                            <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#0369A1", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                                Section 1 — Identity &amp; Contact
                            </Typography>
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2.25, p: 1.5, borderRadius: "14px", background: "rgba(255,255,255,0.85)", border: "1px dashed #93C5FD" }}>
                            <Box sx={{ width: 54, height: 54, borderRadius: "50%", overflow: "hidden", background: "linear-gradient(135deg, #DBEAFE, #EFF6FF)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: "2px solid #93C5FD" }}>
                                {addPhotoPreview ? <img src={addPhotoPreview} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <PersonIcon sx={{ color: "#2563EB", fontSize: 28 }} />}
                            </Box>
                            <Box>
                                <Button component="label" size="small" variant="outlined" sx={{ textTransform: "none", borderRadius: "9999px", fontSize: 12, fontWeight: 700, borderColor: "#60A5FA", color: "#1D4ED8", background: "#EFF6FF", px: 1.75, "&:hover": { background: "#DBEAFE" } }}>
                                    {photoUploading ? "Uploading…" : "Choose Profile Photo"}
                                    <input type="file" hidden accept=".jpg,.jpeg,.png,.webp" onChange={e => {
                                        const file = e.target.files?.[0];
                                        if (!validatePhotoFile(file)) return;
                                        setAddPhotoFile(file);
                                        const reader = new FileReader();
                                        reader.onload = ev => setAddPhotoPreview(ev.target.result);
                                        reader.readAsDataURL(file);
                                    }} />
                                </Button>
                                <Typography sx={{ fontSize: 11, color: "#64748B", mt: 0.45 }}>JPG, PNG or WEBP · Optional avatar</Typography>
                            </Box>
                        </Box>

                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.8 }}>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>First Name<span style={{ color: "#EF4444", marginLeft: 3 }}>*</span></Typography>
                                <TextField fullWidth size="small" placeholder="e.g. Aarav" value={newUser.first_name || ""} onChange={e => setNewUser(p => ({ ...p, first_name: e.target.value }))} error={Boolean(addErrors.first_name)} helperText={addErrors.first_name} sx={formInputSx} />
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Last Name</Typography>
                                <TextField fullWidth size="small" placeholder="e.g. Sharma" value={newUser.last_name || ""} onChange={e => setNewUser(p => ({ ...p, last_name: e.target.value }))} sx={formInputSx} />
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Email Address<span style={{ color: "#EF4444", marginLeft: 3 }}>*</span></Typography>
                                <TextField fullWidth size="small" placeholder="e.g. user@company.com" value={newUser.email || ""} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))} error={Boolean(addErrors.email)} helperText={addErrors.email} sx={formInputSx} />
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Mobile Number</Typography>
                                <TextField fullWidth size="small" placeholder="e.g. 9876543210" value={newUser.mob_no || ""} onChange={e => setNewUser(p => ({ ...p, mob_no: e.target.value.replace(/[^0-9]/g, "") }))} sx={formInputSx} />
                            </Box>
                        </Box>
                    </Box>

                    {/* Section 2: Credentials & Team Access */}
                    <Box sx={{
                        background: "linear-gradient(125deg, rgba(124,58,237,0.06) 0%, #FFFFFF 55%, rgba(79,70,229,0.08) 100%)",
                        p: { xs: 2, sm: 2.5 },
                        borderRadius: "18px",
                        border: "1px solid #DDD6FE",
                        borderLeft: "4.5px solid #7C3AED",
                        boxShadow: "0 4px 16px rgba(124, 58, 237, 0.06)"
                    }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2, pb: 1.2, borderBottom: "1px solid #EDE9FE" }}>
                            <Box sx={{ width: 30, height: 30, borderRadius: "9px", background: "#EDE9FE", color: "#7C3AED", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <SecurityIcon sx={{ fontSize: 17 }} />
                            </Box>
                            <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#5B21B6", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                                Section 2 — Credentials &amp; Role Access
                            </Typography>
                        </Box>

                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.8 }}>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Password<span style={{ color: "#EF4444", marginLeft: 3 }}>*</span></Typography>
                                <TextField
                                    fullWidth size="small"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={newUser.new_password || ""}
                                    onChange={e => setNewUser(p => ({ ...p, new_password: e.target.value }))}
                                    error={Boolean(addErrors.new_password)}
                                    helperText={addErrors.new_password}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton size="small" onClick={() => setShowPassword(p => !p)}>
                                                    {showPassword ? <VisibilityOffIcon sx={{ fontSize: 16 }} /> : <VisibilityIcon sx={{ fontSize: 16 }} />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={formInputSx}
                                />
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Confirm Password<span style={{ color: "#EF4444", marginLeft: 3 }}>*</span></Typography>
                                <TextField
                                    fullWidth size="small"
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={newUser.confirm_password || ""}
                                    onChange={e => setNewUser(p => ({ ...p, confirm_password: e.target.value }))}
                                    error={Boolean(addErrors.confirm_password)}
                                    helperText={addErrors.confirm_password}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton size="small" onClick={() => setShowConfirmPassword(p => !p)}>
                                                    {showConfirmPassword ? <VisibilityOffIcon sx={{ fontSize: 16 }} /> : <VisibilityIcon sx={{ fontSize: 16 }} />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={formInputSx}
                                />
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Role</Typography>
                                <FormControl fullWidth size="small">
                                    <Select displayEmpty value={newUser.roleMasterId || ""} onChange={e => setNewUser(p => ({ ...p, roleMasterId: e.target.value }))} sx={formSelectSx} MenuProps={{ sx: { zIndex: 99999 } }}>
                                        <MenuItem value="">Select role</MenuItem>
                                        {roleOptions.map(r => <MenuItem key={r.id} value={String(r.id)}>{r.name}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Level</Typography>
                                <FormControl fullWidth size="small">
                                    <Select displayEmpty value={newUser.level || ""} onChange={e => setNewUser(p => ({ ...p, level: e.target.value }))} sx={formSelectSx} MenuProps={{ sx: { zIndex: 99999 } }}>
                                        <MenuItem value="">Select level</MenuItem>
                                        {levelOptions.map(l => <MenuItem key={l.id} value={l.name}>{l.name}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Department</Typography>
                                <FormControl fullWidth size="small">
                                    <Select displayEmpty value={newUser.department || ""} onChange={e => setNewUser(p => ({ ...p, department: e.target.value }))} sx={formSelectSx} MenuProps={{ sx: { zIndex: 99999 } }}>
                                        <MenuItem value="">Select department</MenuItem>
                                        {departmentOptions.map(d => <MenuItem key={d.id} value={d.departmentName}>{d.departmentName} ({d.departmentCode})</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Report To</Typography>
                                <FormControl fullWidth size="small">
                                    <Select displayEmpty value={newUser.report_to || ""} onChange={e => setNewUser(p => ({ ...p, report_to: e.target.value }))} sx={formSelectSx} MenuProps={{ sx: { zIndex: 99999 } }}>
                                        <MenuItem value="">Select supervisor</MenuItem>
                                        {getEligibleSupervisors().map(u => <MenuItem key={u.userId} value={String(u.userId)}>{u.fullName || u.email} ({u.userId})</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Box>
                        </Box>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: { xs: 2.5, sm: 3 }, py: 2, background: "#FFFFFF", borderTop: "1px solid #E2E8F0", display: "flex", justifyContent: "flex-end", gap: 1.5, flexShrink: 0 }}>
                    <Button onClick={() => setAddDialog(false)} variant="outlined" sx={{ textTransform: "none", borderRadius: "9999px", borderColor: "#CBD5E1", color: "#475569", fontWeight: 700, fontSize: 13, px: 2.6, py: 0.85, "&:hover": { background: "#F1F5F9" } }}>Cancel</Button>
                    <Button onClick={handleAddUser} disabled={saving} variant="contained" sx={{ textTransform: "none", borderRadius: "9999px", background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)", "&:hover": { background: "linear-gradient(135deg, #4338CA 0%, #6D28D9 100%)" }, fontWeight: 800, fontSize: 13, px: 3.2, py: 0.85, boxShadow: "0 6px 18px rgba(79, 70, 229, 0.32)" }}>
                        {saving ? <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><CircularProgress size={14} color="inherit" />Creating…</Box> : "Create User"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Unauthorized Dialog */}
            <Dialog open={unauthDialog} onClose={() => setUnauthDialog(false)} maxWidth="xs" fullWidth sx={{ zIndex: 9999 }} PaperProps={{ sx: { borderRadius: "18px" } }}>
                <DialogContent sx={{ p: 3, textAlign: "center" }}>
                    <SecurityIcon sx={{ fontSize: 40, color: "#EF4444", mb: 1 }} />
                    <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#1E293B", mb: 0.5 }}>Admin Required</Typography>
                    <Typography sx={{ fontSize: 13, color: "#64748B" }}>Only Admins can add new users.</Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3, justifyContent: "center" }}>
                    <Button onClick={() => setUnauthDialog(false)} variant="contained" sx={{ textTransform: "none", borderRadius: "9999px", background: "linear-gradient(135deg,#4F46E5,#7C3AED)", fontWeight: 700, px: 3 }}>OK</Button>
                </DialogActions>
            </Dialog>

            {orgTypeDialogUser && (
                <OrgTypeDialog open={!!orgTypeDialogUser} org={orgTypeDialogUser} onClose={() => setOrgTypeDialogUser(null)}
                    onSave={(newType) => {
                        if (orgTypeDialogUser?.orgId) {
                            API.put(`/api/organizations/${orgTypeDialogUser.orgId}`, { org_type: newType }).catch(() => { });
                        }
                        const isCurrent =
                            String(orgTypeDialogUser?.orgId) === String(accountId) ||
                            _smIsSuperAdmin ||
                            !accountId ||
                            accountId === "0" ||
                            accountId === "1";
                        if (isCurrent) {
                            setAuthItem("orgType", newType);
                            window.dispatchEvent(new Event("orgTypeChanged"));
                            window.dispatchEvent(new Event("orgSetupChanged"));
                        }
                        setOrgTypeDialogUser(null);
                        loadUsers();
                    }} />
            )}

            {/* Edit User Dialog (Redesigned Clean 2-Section Layout) */}
            <Dialog
                open={editUserDialog.open}
                onClose={() => setEditUserDialog({ open: false, user: null })}
                maxWidth="md"
                fullWidth
                sx={{ zIndex: 9999 }}
                PaperProps={{
                    sx: {
                        borderRadius: "22px",
                        maxWidth: { xs: "95vw", sm: "740px" },
                        maxHeight: "88vh",
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                        boxShadow: "0 28px 64px -12px rgba(15, 23, 42, 0.28)"
                    }
                }}
            >
                <Box sx={{
                    px: { xs: 2.5, sm: 3 },
                    py: 2.25,
                    background: "linear-gradient(125deg, #DBEAFE 0%, #EEF2FF 52%, #D1FAE5 100%)",
                    borderBottom: "2px solid transparent",
                    borderImage: "linear-gradient(90deg, #0284C7, #4F46E5, #10B981) 1",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexShrink: 0,
                }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.6 }}>
                        <Box sx={{
                            width: 42, height: 42, borderRadius: "13px",
                            background: "linear-gradient(135deg, #0284C7, #4F46E5)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            boxShadow: "0 6px 16px rgba(2, 132, 199, 0.28)"
                        }}>
                            <EditIcon sx={{ color: "#FFFFFF", fontSize: 21 }} />
                        </Box>
                        <Box>
                            <Typography sx={{ fontSize: 17.5, fontWeight: 900, color: "#0F172A", letterSpacing: "-0.015em" }}>Edit User</Typography>
                            <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#475569", mt: 0.15 }}>Update member profile details, role &amp; team mapping.</Typography>
                        </Box>
                    </Box>
                    <IconButton size="small" onClick={() => setEditUserDialog({ open: false, user: null })} sx={{ width: 34, height: 34, borderRadius: "10px", color: "#334155", background: "rgba(255,255,255,0.85)", border: "1px solid rgba(15,23,42,0.08)", "&:hover": { background: "#FEE2E2", color: "#DC2626" } }}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </Box>

                <DialogContent sx={{ p: { xs: 2.25, sm: 3 }, background: "#F4F7FC", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 2.5 }}>
                    {/* Section 1: Identity & Contact */}
                    <Box sx={{
                        background: "linear-gradient(125deg, rgba(2,132,199,0.06) 0%, #FFFFFF 55%, rgba(56,189,248,0.08) 100%)",
                        p: { xs: 2, sm: 2.5 },
                        borderRadius: "18px",
                        border: "1px solid #BAE6FD",
                        borderLeft: "4.5px solid #0284C7",
                        boxShadow: "0 4px 16px rgba(2, 132, 199, 0.06)"
                    }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2, pb: 1.2, borderBottom: "1px solid #E0F2FE" }}>
                            <Box sx={{ width: 30, height: 30, borderRadius: "9px", background: "#E0F2FE", color: "#0284C7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <PersonIcon sx={{ fontSize: 17 }} />
                            </Box>
                            <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#0369A1", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                                Section 1 — Identity &amp; Contact
                            </Typography>
                        </Box>

                        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2.25, p: 1.5, borderRadius: "14px", background: "rgba(255,255,255,0.85)", border: "1px dashed #7DD3FC" }}>
                            <Box sx={{ width: 54, height: 54, borderRadius: "50%", overflow: "hidden", background: "linear-gradient(135deg, #E0F2FE, #EFF6FF)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: "2px solid #7DD3FC" }}>
                                {editPhotoPreview || empPhotoUrl(editUserDialog.user?.empPhotoUrl) ? (
                                    <img src={editPhotoPreview || empPhotoUrl(editUserDialog.user?.empPhotoUrl)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                ) : <PersonIcon sx={{ color: "#0284C7", fontSize: 28 }} />}
                            </Box>
                            <Box>
                                <Button component="label" size="small" variant="outlined" sx={{ textTransform: "none", borderRadius: "9999px", fontSize: 12, fontWeight: 700, borderColor: "#38BDF8", color: "#0369A1", background: "#F0F9FF", px: 1.75, "&:hover": { background: "#E0F2FE" } }}>
                                    {photoUploading ? "Uploading…" : "Change Photo"}
                                    <input type="file" hidden accept=".jpg,.jpeg,.png,.webp" onChange={e => {
                                        const file = e.target.files?.[0];
                                        if (!validatePhotoFile(file)) return;
                                        setEditPhotoFile(file);
                                        const reader = new FileReader();
                                        reader.onload = ev => setEditPhotoPreview(ev.target.result);
                                        reader.readAsDataURL(file);
                                    }} />
                                </Button>
                                <Typography sx={{ fontSize: 11, color: "#64748B", mt: 0.45 }}>JPG, PNG or WEBP · Max 5MB</Typography>
                            </Box>
                        </Box>

                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.8 }}>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>First Name<span style={{ color: "#EF4444", marginLeft: 3 }}>*</span></Typography>
                                <TextField fullWidth size="small" placeholder="e.g. Aarav" value={editUserData.first_name || ""} onChange={e => setEditUserData(p => ({ ...p, first_name: e.target.value }))} error={Boolean(editErrors.first_name)} helperText={editErrors.first_name} sx={formInputSx} />
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Last Name</Typography>
                                <TextField fullWidth size="small" placeholder="e.g. Sharma" value={editUserData.last_name || ""} onChange={e => setEditUserData(p => ({ ...p, last_name: e.target.value }))} sx={formInputSx} />
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Email Address<span style={{ color: "#EF4444", marginLeft: 3 }}>*</span></Typography>
                                <TextField fullWidth size="small" placeholder="e.g. user@company.com" value={editUserData.email || ""} onChange={e => setEditUserData(p => ({ ...p, email: e.target.value }))} error={Boolean(editErrors.email)} helperText={editErrors.email} sx={formInputSx} />
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Mobile Number</Typography>
                                <TextField fullWidth size="small" placeholder="e.g. 9876543210" value={editUserData.mob_no || ""} onChange={e => setEditUserData(p => ({ ...p, mob_no: e.target.value.replace(/[^0-9]/g, "") }))} sx={formInputSx} />
                            </Box>
                        </Box>
                    </Box>

                    {/* Section 2: Role & Team Mapping */}
                    <Box sx={{
                        background: "linear-gradient(125deg, rgba(124,58,237,0.06) 0%, #FFFFFF 55%, rgba(79,70,229,0.08) 100%)",
                        p: { xs: 2, sm: 2.5 },
                        borderRadius: "18px",
                        border: "1px solid #DDD6FE",
                        borderLeft: "4.5px solid #7C3AED",
                        boxShadow: "0 4px 16px rgba(124, 58, 237, 0.06)"
                    }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2, pb: 1.2, borderBottom: "1px solid #EDE9FE" }}>
                            <Box sx={{ width: 30, height: 30, borderRadius: "9px", background: "#EDE9FE", color: "#7C3AED", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <SecurityIcon sx={{ fontSize: 17 }} />
                            </Box>
                            <Typography sx={{ fontSize: 12, fontWeight: 800, color: "#5B21B6", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                                Section 2 — Role &amp; Team Mapping
                            </Typography>
                        </Box>

                        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.8 }}>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Role</Typography>
                                <FormControl fullWidth size="small">
                                    <Select displayEmpty value={editUserData.roleMasterId || ""} onChange={e => setEditUserData(p => ({ ...p, roleMasterId: e.target.value }))} sx={formSelectSx} MenuProps={{ sx: { zIndex: 99999 } }}>
                                        <MenuItem value="">Select role</MenuItem>
                                        {roleOptions.map(r => <MenuItem key={r.id} value={String(r.id)}>{r.name}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Level</Typography>
                                <FormControl fullWidth size="small">
                                    <Select displayEmpty value={editUserData.level || ""} onChange={e => setEditUserData(p => ({ ...p, level: e.target.value }))} sx={formSelectSx} MenuProps={{ sx: { zIndex: 99999 } }}>
                                        <MenuItem value="">Select level</MenuItem>
                                        {levelOptions.map(l => <MenuItem key={l.id} value={l.name}>{l.name}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Department</Typography>
                                <FormControl fullWidth size="small">
                                    <Select displayEmpty value={editUserData.department || ""} onChange={e => setEditUserData(p => ({ ...p, department: e.target.value }))} sx={formSelectSx} MenuProps={{ sx: { zIndex: 99999 } }}>
                                        <MenuItem value="">Select department</MenuItem>
                                        {departmentOptions.map(d => <MenuItem key={d.id} value={d.departmentName}>{d.departmentName} ({d.departmentCode})</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Box>
                            <Box>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>Report To</Typography>
                                <FormControl fullWidth size="small">
                                    <Select displayEmpty value={editUserData.report_to || ""} onChange={e => setEditUserData(p => ({ ...p, report_to: e.target.value }))} sx={formSelectSx} MenuProps={{ sx: { zIndex: 99999 } }}>
                                        <MenuItem value="">Select supervisor</MenuItem>
                                        {getEligibleSupervisors(editUserDialog.user?.userId).map(u => <MenuItem key={u.userId} value={String(u.userId)}>{u.fullName || u.email} ({u.userId})</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Box>
                        </Box>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: { xs: 2.5, sm: 3 }, py: 2, background: "#FFFFFF", borderTop: "1px solid #E2E8F0", display: "flex", justifyContent: "flex-end", gap: 1.5, flexShrink: 0 }}>
                    <Button onClick={() => setEditUserDialog({ open: false, user: null })} variant="outlined" sx={{ textTransform: "none", borderRadius: "9999px", borderColor: "#CBD5E1", color: "#475569", fontWeight: 700, fontSize: 13, px: 2.6, py: 0.85, "&:hover": { background: "#F1F5F9" } }}>Cancel</Button>
                    <Button onClick={handleEditUser} disabled={editSaving} variant="contained" sx={{ textTransform: "none", borderRadius: "9999px", background: "linear-gradient(135deg, #0284C7 0%, #4F46E5 100%)", "&:hover": { background: "linear-gradient(135deg, #0369A1 0%, #4338CA 100%)" }, fontWeight: 800, fontSize: 13, px: 3.2, py: 0.85, boxShadow: "0 6px 18px rgba(2, 132, 199, 0.30)" }}>
                        {editSaving ? <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}><CircularProgress size={14} color="inherit" />Saving…</Box> : "Save Changes"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Notification Toast */}
            <Snackbar
                open={toast.open}
                autoHideDuration={4000}
                onClose={() => setToast(p => ({ ...p, open: false }))}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                sx={{ zIndex: 100000 }}
            >
                <Alert
                    severity={toast.severity}
                    variant="filled"
                    onClose={() => setToast(p => ({ ...p, open: false }))}
                    sx={{ borderRadius: "10px", fontWeight: 600, fontSize: 13, boxShadow: "0 8px 24px rgba(0,0,0,0.18)" }}
                >
                    {toast.msg}
                </Alert>
            </Snackbar>
        </>
    );
}

// ─── ORG SETUP PANEL (Company Details: Org Info, Fiscal Year, Business Hours) ─
function OrgSetupPanel({ org, onBack }) {
    const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });
    const showSnack = (msg, severity = "success") => setSnack({ open: true, msg, severity });
    const [editSection, setEditSection] = useState(null);

    const [companyInfo, setCompanyInfo] = useState({ name: org.name, email: org.email || "", phone: org.phone || "", website: org.website || "", city: "", state: "", country: "India", gst: "" });
    const [companyEdit, setCompanyEdit] = useState({});
    const [fiscalInfo, setFiscalInfo] = useState({ beginsIn: "April", displayFormat: "Starting Year (Q – YYYY)", configuredBy: "Admin" });
    const [fiscalEdit, setFiscalEdit] = useState({});
    const [bizHours, setBizHours] = useState({ weekStart: "Monday", businessDays: "Monday – Friday", startTime: "09:30", endTime: "19:00", shifts: "2 Shifts Configured" });
    const [bizEdit, setBizEdit] = useState({});

    const startEdit = (section, currentData, setEditFn) => { setEditFn({ ...currentData }); setEditSection(section); };
    const cancelEdit = () => setEditSection(null);

    const saveEdit = async (section, editData, setData, setEditFn, apiCall) => {
        try {
            if (apiCall) await apiCall(editData);
            setData(prev => ({ ...prev, ...editData }));
            showSnack("Saved successfully!");
        } catch { showSnack("Save failed.", "error"); }
        setEditSection(null);
        setEditFn({});
    };

    // renderField: plain render fn (not a React component) — avoids re-render issues
    const renderField = (label, editKey, section, editState, setEditState, type = "text", options) => {
        const isEditing = editSection === section;
        const val = editKey ? (editState[editKey] || "") : "";
        return (
            <Box sx={{ background: "#F8FAFC", border: `1.5px solid ${isEditing ? "#4F46E5" : "#E8EDF5"}`, borderRadius: "10px", p: "10px 14px", display: "flex", flexDirection: "column", gap: 0.5, transition: "border-color 0.2s" }}>
                <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</Typography>
                {isEditing ? (
                    type === "select" ? (
                        <FormControl size="small" sx={{ mt: 0.3 }}>
                            <Select value={val} onChange={e => setEditState(p => ({ ...p, [editKey]: e.target.value }))} sx={{ fontSize: 13, borderRadius: "6px" }}>
                                {(options || []).map(o => <MenuItem key={o} value={o} sx={{ fontSize: 13 }}>{o}</MenuItem>)}
                            </Select>
                        </FormControl>
                    ) : (
                        <TextField size="small" fullWidth value={val}
                            onChange={e => setEditState(p => ({ ...p, [editKey]: e.target.value }))}
                            sx={{ mt: 0.3, "& .MuiOutlinedInput-root": { fontSize: 13, borderRadius: "6px", height: "32px", "& fieldset": { borderColor: "#CBD5E1" }, "&.Mui-focused fieldset": { borderColor: "#4F46E5" }, "& input": { padding: "0 10px" } } }} />
                    )
                ) : (
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: val ? "#1E293B" : "#CBD5E1" }}>{val || "—"}</Typography>
                )}
            </Box>
        );
    };

    const renderSection = (number, title, icon, section, accent = "#4F46E5", onStartEdit, onSave, onCancel, isSaving, children) => {
        const isEditing = editSection === section;
        return (
            <Box sx={{ background: "#fff", border: "1px solid #E8EDF5", borderRadius: "14px", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", px: 2.5, py: 1.5, background: `linear-gradient(135deg, ${accent}18, #fff)`, borderBottom: "1px solid #F1F5F9" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Box sx={{ width: 28, height: 28, borderRadius: "8px", background: accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 900, boxShadow: `0 3px 8px ${accent}50` }}>{number}</Box>
                        <Box sx={{ width: 22, height: 22, color: accent }}>{icon}</Box>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#0F172A", textTransform: "uppercase", letterSpacing: "0.05em" }}>{title}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", gap: 0.8 }}>
                        {isEditing ? (
                            <>
                                <Box onClick={onCancel || cancelEdit} sx={{ display: "flex", alignItems: "center", gap: 0.5, px: 1.5, py: 0.5, borderRadius: "7px", cursor: "pointer", border: "1.5px solid #E2E8F0", color: "#64748B", fontSize: 11.5, fontWeight: 700, "&:hover": { background: "#F1F5F9" } }}>
                                    <CancelIcon sx={{ fontSize: 13 }} /> Cancel
                                </Box>
                                <Box onClick={() => !isSaving && onSave && onSave()} sx={{ display: "flex", alignItems: "center", gap: 0.5, px: 1.5, py: 0.5, borderRadius: "7px", cursor: "pointer", background: accent, color: "#fff", fontSize: 11.5, fontWeight: 700, opacity: isSaving ? 0.7 : 1 }}>
                                    <SaveIcon sx={{ fontSize: 13 }} /> {isSaving ? "Saving…" : "Save"}
                                </Box>
                            </>
                        ) : (
                            onStartEdit && (
                                <Box onClick={onStartEdit} sx={{ display: "flex", alignItems: "center", gap: 0.5, px: 1.5, py: 0.5, borderRadius: "7px", cursor: "pointer", border: `1.5px solid ${accent}40`, color: accent, fontSize: 11.5, fontWeight: 700, "&:hover": { background: accent, color: "#fff" } }}>
                                    <EditIcon sx={{ fontSize: 13 }} /> Edit
                                </Box>
                            )
                        )}
                    </Box>
                </Box>
                <Box sx={{ p: 2.5 }}>{children}</Box>
            </Box>
        );
    };

    return (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, px: 2.5, py: 1.5, borderBottom: "1px solid #E2E8F0", background: "#fff" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <IconButton size="small" onClick={onBack} sx={{ color: "#475569", background: "#F1F5F9", borderRadius: "8px", "&:hover": { background: "#E2E8F0" } }}><ArrowBackIcon sx={{ fontSize: 17 }} /></IconButton>
                    <Box sx={{ width: 34, height: 34, borderRadius: "10px", background: org.color || "linear-gradient(135deg,#4F46E5,#0EA5E9)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900, color: "#fff" }}>{org.name.charAt(0)}</Box>
                    <Box>
                        <Typography sx={{ fontSize: 14, fontWeight: 800, color: "#0F172A" }}>{org.name}</Typography>
                        <Typography sx={{ fontSize: 11, color: "#64748B" }}>Org ID: {org.orgId}{org.email ? ` · ${org.email}` : ""}</Typography>
                    </Box>
                </Box>
                <Chip
                    icon={<BusinessIcon sx={{ fontSize: 14 }} />}
                    label="Company Details"
                    size="small"
                    sx={{ background: "#EEF2FF", color: "#4F46E5", border: "1px solid #C7D2FE", fontWeight: 800, fontSize: 11.5, height: 28, px: 0.5 }}
                />
            </Box>
            <Box sx={{ overflow: "auto", flex: 1, p: 3 }}>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    {renderSection("1", "Organization Information", <BusinessIcon sx={{ fontSize: 18 }} />, "company", "#3B82F6",
                        () => startEdit("company", companyInfo, setCompanyEdit),
                        () => saveEdit("company", companyEdit, setCompanyInfo, setCompanyEdit, async (data) => { await API.put(`/api/organizations/${org.orgId}`, { companyName: data.name, email: data.email, mobile: data.phone, workspace: data.website, gstNumber: data.gst }); }),
                        cancelEdit, false,
                        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1.5 }}>
                            {[
                                { label: "Organization Name", key: "name" },
                                { label: "Org ID", key: "orgId", static: org.orgId },
                                { label: "Email", key: "email" },
                                { label: "Phone", key: "phone" },
                                { label: "Website", key: "website" },
                                { label: "City", key: "city", type: "select", options: getCitiesByState(companyEdit.state || companyInfo.state) },
                                { label: "State", key: "state", type: "select", options: getStatesByCountry(companyEdit.country || companyInfo.country) },
                                { label: "Country", key: "country", type: "select", options: getDropdownValues("COUNTRY") },
                                { label: "GST No.", key: "gst" },
                            ].map(f => {
                                if (f.static !== undefined) {
                                    return (
                                        <Box key={f.label} sx={{ background: "#F8FAFC", border: "1px solid #E8EDF5", borderRadius: "10px", p: "10px 14px" }}>
                                            <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>{f.label}</Typography>
                                            <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1E293B", mt: 0.3 }}>{f.static}</Typography>
                                        </Box>
                                    );
                                }
                                const isEditing = editSection === "company";
                                const val = isEditing ? (companyEdit[f.key] || "") : (companyInfo[f.key] || "");
                                return (
                                    <Box key={f.label} sx={{ background: "#F8FAFC", border: `1.5px solid ${isEditing ? "#3B82F6" : "#E8EDF5"}`, borderRadius: "10px", p: "10px 14px", transition: "border-color 0.2s" }}>
                                        <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.06em" }}>{f.label}</Typography>
                                        {isEditing ? (
                                            f.type === "select" ? (
                                                <FormControl size="small" fullWidth sx={{ mt: 0.3 }}>
                                                    <Select
                                                        displayEmpty
                                                        value={(f.options || []).includes(val) ? val : ""}
                                                        onChange={e => {
                                                            const nextVal = e.target.value;
                                                            setCompanyEdit(p => ({
                                                                ...p,
                                                                [f.key]: nextVal,
                                                                ...(f.key === "country" ? { state: "", city: "" } : {}),
                                                                ...(f.key === "state" ? { city: "" } : {}),
                                                            }));
                                                        }}
                                                        sx={{ fontSize: 13, borderRadius: "6px" }}
                                                    >
                                                        <MenuItem value="" sx={{ fontSize: 13, color: "#94A3B8" }}>Select {f.label}</MenuItem>
                                                        {(f.options || []).map(o => <MenuItem key={o} value={o} sx={{ fontSize: 13 }}>{o}</MenuItem>)}
                                                    </Select>
                                                </FormControl>
                                            ) : (
                                                <TextField size="small" fullWidth value={val} onChange={e => setCompanyEdit(p => ({ ...p, [f.key]: e.target.value }))}
                                                    sx={{ mt: 0.3, "& .MuiOutlinedInput-root": { fontSize: 13, borderRadius: "6px", height: "32px", "& fieldset": { borderColor: "#CBD5E1" }, "& input": { padding: "0 10px" } } }} />
                                            )
                                        ) : (
                                            <Typography sx={{ fontSize: 13, fontWeight: 600, color: val ? "#1E293B" : "#CBD5E1", mt: 0.3 }}>{val || "—"}</Typography>
                                        )}
                                    </Box>
                                );
                            })}
                        </Box>
                    )}

                    {/* Fiscal Year */}
                    {renderSection("2", "Fiscal Year", <CalendarMonthIcon sx={{ fontSize: 18 }} />, "fiscal", "#8B5CF6",
                        () => startEdit("fiscal", fiscalInfo, setFiscalEdit),
                        () => saveEdit("fiscal", fiscalEdit, setFiscalInfo, setFiscalEdit, null),
                        cancelEdit, false,
                        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1.5 }}>
                            {renderField("Begins In", "beginsIn", "fiscal", editSection === "fiscal" ? fiscalEdit : fiscalInfo, setFiscalEdit, "select", ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"])}
                            {renderField("Display Format", "displayFormat", "fiscal", editSection === "fiscal" ? fiscalEdit : fiscalInfo, setFiscalEdit, "select", ["Starting Year (Q – YYYY)", "Ending Year (YYYY – Q)"])}
                            {renderField("Configured By", "configuredBy", "fiscal", editSection === "fiscal" ? fiscalEdit : fiscalInfo, setFiscalEdit)}
                        </Box>
                    )}

                    {/* Business Hours */}
                    {renderSection("3", "Business Hours", <ScheduleIcon sx={{ fontSize: 18 }} />, "biz", "#059669",
                        () => startEdit("biz", bizHours, setBizEdit),
                        () => saveEdit("biz", bizEdit, setBizHours, setBizEdit, null),
                        cancelEdit, false,
                        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1.5 }}>
                            {renderField("Week Start", "weekStart", "biz", editSection === "biz" ? bizEdit : bizHours, setBizEdit, "select", ["Monday", "Sunday", "Saturday"])}
                            {renderField("Business Days", "businessDays", "biz", editSection === "biz" ? bizEdit : bizHours, setBizEdit)}
                            {renderField("Start Time", "startTime", "biz", editSection === "biz" ? bizEdit : bizHours, setBizEdit)}
                            {renderField("End Time", "endTime", "biz", editSection === "biz" ? bizEdit : bizHours, setBizEdit)}
                            {renderField("Shifts", "shifts", "biz", editSection === "biz" ? bizEdit : bizHours, setBizEdit)}
                        </Box>
                    )}
                </Box>
            </Box>

            <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(p => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
                <Alert severity={snack.severity} variant="filled" onClose={() => setSnack(p => ({ ...p, open: false }))} sx={{ borderRadius: "10px", fontWeight: 600 }}>{snack.msg}</Alert>
            </Snackbar>
        </Box>
    );
}

// ─── ORG TYPE SELECTOR DIALOG (Neumorphic Soft-UI) ───────────────────────────
function OrgTypeDialog({ open, org, onClose, onSave }) {
    const parseTypes = (val) => {
        if (isRisUser()) return ["HRMS"];
        if (!val) return [];
        if (Array.isArray(val)) return val;
        return val.split(",").map(s => s.trim()).filter(Boolean);
    };
    const [orgTypes, setOrgTypes] = useState(parseTypes(org?.org_type));
    useEffect(() => { if (open) setOrgTypes(parseTypes(org?.org_type)); }, [open, org]);
    const [saving, setSaving] = useState(false);

    const ORG_TYPES = [
        { key: "B2B", label: "Enterprise Sales", sub: "B2B", icon: <BusinessIcon sx={{ fontSize: 22 }} />, color: "#2563EB", desc: "Pipeline CRM — leads, deals, companies, contacts, quotes & sales orders" },
        { key: "B2C", label: "Retail Sales", sub: "B2C", icon: <StoreIcon sx={{ fontSize: 22 }} />, color: "#059669", desc: "Retail suite — Customer 360, loyalty, offers, price lists, cart, POS & appointments" },
        { key: "Marketing", label: "Marketing", sub: "Marketing", icon: <CampaignIcon sx={{ fontSize: 22 }} />, color: "#4F46E5", desc: "Marketing automation — campaigns, lead scoring, scraping, WhatsApp & email" },
    ];

    const toggleType = (key) => {
        setOrgTypes(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
    };

    const handleSave = async () => {
        if (orgTypes.length === 0) return;
        setSaving(true);
        const typeValue = orgTypes.join(",");
        try {
            if (org?.orgId) {
                await API.put(`/api/organizations/${org.orgId}`, { org_type: typeValue });
            }
            onSave(typeValue);
        } catch {
            alert("Failed to save org type");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            sx={{ zIndex: 2100 }}
            BackdropProps={{ sx: { background: "rgba(15, 23, 42, 0.55)", backdropFilter: "blur(8px)" } }}
            PaperProps={{
                sx: {
                    borderRadius: "28px",
                    overflow: "hidden",
                    background: NEU_BG,
                    border: "1.5px solid rgba(255,255,255,0.8)",
                    boxShadow: "20px 20px 44px rgba(15, 23, 42, 0.35), -10px -10px 28px rgba(255, 255, 255, 0.3)",
                },
            }}
        >
            {/* Neumorphic Header */}
            <Box sx={{ px: 3.25, py: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(203, 213, 225, 0.65)" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.6 }}>
                    <Box sx={{
                        width: 44, height: 44, borderRadius: "14px",
                        background: NEU_BG, boxShadow: NEU_RAISED_SM,
                        border: "1px solid rgba(255,255,255,0.8)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: "#4F46E5",
                    }}>
                        <HubIcon sx={{ fontSize: 22 }} />
                    </Box>
                    <Box>
                        <Typography sx={{ fontSize: 17.5, fontWeight: 900, color: "#0F172A", letterSpacing: "-0.015em" }}>Set Organisation Type</Typography>
                        <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#64748B", mt: 0.2 }}>
                            {org?.name} · Choose suites enabled for this workspace
                        </Typography>
                    </Box>
                </Box>
                <IconButton
                    onClick={onClose}
                    sx={{
                        width: 36, height: 36, borderRadius: "12px",
                        background: NEU_BG, boxShadow: NEU_RAISED_SM,
                        border: "1px solid rgba(255,255,255,0.8)", color: "#475569",
                        "&:hover": { color: "#DC2626" },
                        "&:active": { boxShadow: NEU_INSET },
                    }}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </Box>

            {/* Tactile Neumorphic Option Cards */}
            <DialogContent sx={{ p: 3, background: NEU_BG }}>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1.85 }}>
                    {ORG_TYPES.map(t => {
                        const selected = orgTypes.includes(t.key);
                        return (
                            <Box
                                key={t.key}
                                onClick={() => toggleType(t.key)}
                                sx={{
                                    display: "flex", alignItems: "center", gap: 2, p: 2,
                                    borderRadius: "18px", cursor: "pointer",
                                    background: selected ? "#E6ECF5" : NEU_BG,
                                    boxShadow: selected
                                        ? `inset 5px 5px 11px #CBD6E6, inset -5px -5px 11px #FFFFFF, 0 0 0 2px ${t.color}`
                                        : NEU_RAISED,
                                    border: "1px solid rgba(255,255,255,0.75)",
                                    transition: "all 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
                                    "&:hover": !selected ? { transform: "translateY(-1px)" } : {},
                                }}
                            >
                                <Box sx={{
                                    width: 46, height: 46, borderRadius: "14px",
                                    background: selected ? `linear-gradient(135deg, ${t.color}, ${t.color}DD)` : NEU_BG,
                                    boxShadow: selected ? `0 6px 14px ${t.color}42` : NEU_RAISED_SM,
                                    border: "1px solid rgba(255,255,255,0.8)",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    color: selected ? "#FFFFFF" : t.color,
                                    flexShrink: 0, transition: "all 0.2s ease",
                                }}>
                                    {t.icon}
                                </Box>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Typography sx={{ fontSize: 14.5, fontWeight: 800, color: selected ? t.color : "#0F172A" }}>{t.label}</Typography>
                                        <Box sx={{
                                            px: 0.95, py: 0.2, borderRadius: "9999px",
                                            background: NEU_BG, boxShadow: selected ? NEU_INSET : NEU_RAISED_SM,
                                            color: selected ? t.color : "#64748B", fontWeight: 800, fontSize: 9.5,
                                        }}>
                                            {t.sub}
                                        </Box>
                                    </Box>
                                    <Typography sx={{ fontSize: 12, color: "#475569", mt: 0.4, lineHeight: 1.4 }}>{t.desc}</Typography>
                                </Box>
                                <Box sx={{
                                    width: 24, height: 24, borderRadius: "50%",
                                    background: selected ? t.color : NEU_BG,
                                    boxShadow: selected ? `0 2px 8px ${t.color}55` : NEU_INSET,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    flexShrink: 0, transition: "all 0.2s",
                                }}>
                                    {selected && <Box sx={{ width: 9, height: 9, borderRadius: "50%", background: "#fff" }} />}
                                </Box>
                            </Box>
                        );
                    })}
                </Box>
            </DialogContent>

            {/* Tactile Neumorphic Footer */}
            <DialogActions sx={{ px: 3.25, py: 2.25, background: NEU_BG, borderTop: "1px solid rgba(203, 213, 225, 0.65)", gap: 1.5 }}>
                <Button
                    onClick={onClose}
                    sx={{
                        textTransform: "none", borderRadius: "9999px",
                        background: NEU_BG, boxShadow: NEU_RAISED_SM,
                        border: "1px solid rgba(255,255,255,0.8)",
                        color: "#475569", fontWeight: 700, px: 2.5, py: 0.85,
                        "&:hover": { background: "#E6ECF5" },
                        "&:active": { boxShadow: NEU_INSET },
                    }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleSave}
                    disabled={orgTypes.length === 0 || saving}
                    variant="contained"
                    sx={{
                        textTransform: "none", borderRadius: "9999px",
                        background: "linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)",
                        boxShadow: "6px 6px 14px rgba(79, 70, 229, 0.35), -3px -3px 8px rgba(255,255,255,0.6)",
                        fontWeight: 800, px: 3, py: 0.9,
                        "&:hover": { background: "linear-gradient(135deg, #4338CA 0%, #1D4ED8 100%)" },
                    }}
                >
                    {saving ? "Saving…" : "Confirm & Continue"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

// ─── SETTINGS MODAL ───────────────────────────────────────────────────────────
export function SettingsModal({ open, onClose, onNavigate, mode = "settings", onOpenTimeZone }) {
    const { navigate: navCtxNavigate } = useNavigation();
    const { canViewMenu } = useMenuAccess();
    const doNavigate = (pageKey) => { onClose(); navCtxNavigate(pageKey); if (onNavigate) onNavigate(pageKey); };
    const [view, setView] = useState("orgs");
    const [selectedOrg, setSelectedOrg] = useState(null);
    const [typeDialogOrg, setTypeDialogOrg] = useState(null);
    const [orgs, setOrgs] = useState([]);
    const [orgsLoading, setOrgsLoading] = useState(false);
    const [orgsError, setOrgsError] = useState("");
    const accountId = getFromStorage("accountId", "");

    const _smIsSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";
    const _smIsAdmin = (() => {
        try {
            const roles = JSON.parse(localStorage.getItem("roles") || "[]");
            if (roles.some(r => (r.name || r.roleName || r || "").toString().toUpperCase().includes("ADMIN"))) return true;
        } catch { }
        return (localStorage.getItem("roleName") || "").toUpperCase().includes("ADMIN");
    })();
    const canEditDelete = _smIsSuperAdmin || _smIsAdmin;

    const [orgDialog, setOrgDialog] = useState({ open: false, mode: "add", data: null });
    const [orgForm, setOrgForm] = useState({ companyName: "", email: "", mobile: "", workspace: "", location: "", gstNumber: "", mfgType: "", mfgTypeId: null });
    const [orgSaving, setOrgSaving] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    // Setup configuration search, category & MFG Type Master modal state
    const [setupSearch, setSetupSearch] = useState("");
    const [setupCategory, setSetupCategory] = useState("all");
    const [mfgModalOpen, setMfgModalOpen] = useState(false);
    const [activeMfgTypes, setActiveMfgTypes] = useState([]);
    const [mfgTypesLoading, setMfgTypesLoading] = useState(false);

    const fetchActiveMfgTypes = useCallback(async () => {
        setMfgTypesLoading(true);
        try {
            const res = await API.get("/token/mfg-types/active");
            setActiveMfgTypes(Array.isArray(res.data) ? res.data : []);
        } catch {
            try {
                const res2 = await API.get("/api/mfg-types/active");
                setActiveMfgTypes(Array.isArray(res2.data) ? res2.data : []);
            } catch {
                setActiveMfgTypes([]);
            }
        } finally {
            setMfgTypesLoading(false);
        }
    }, []);

    const fetchOrgs = useCallback(async () => {
        setOrgsLoading(true); setOrgsError("");
        try {
            const res = await API.get("/api/organizations");
            const list = (res.data || []).map(o => ({ orgId: o.account_id, name: o.companyName || o.workspace || "Organisation", email: o.email || "", phone: o.mobile || "", website: o.workspace || "", location: o.location || o.city || "—", status: "Active", users: o.users?.length || 1, org_type: o.org_type || "", mfgType: o.mfgType || o.mfg_type || "", mfgTypeId: o.mfgTypeId || o.mfg_type_id || null, _raw: o }));
            const currentOrg = list.find(o => String(o.orgId) === String(accountId)) || (_smIsSuperAdmin && list.length > 0 ? list[0] : null);
            if (currentOrg) {
                if (isRisUser()) {
                    setAuthItem("orgType", "HRMS");
                } else {
                    setAuthItem("orgType", currentOrg.org_type || "");
                    window.dispatchEvent(new Event("orgTypeChanged"));
                    window.dispatchEvent(new Event("orgSetupChanged"));
                }
                if (currentOrg.mfgType) {
                    setAuthItem("mfgType", currentOrg.mfgType);
                }
            }
            setOrgs(list.length > 0 ? list : buildFallback());
        } catch { setOrgs(buildFallback()); }
        finally { setOrgsLoading(false); }
    }, [accountId]);

    const buildFallback = () => [{ orgId: accountId || "1", name: getFromStorage("orgName", "My Organisation"), email: getFromStorage("email", ""), phone: "", website: "", location: "—", status: "Active", users: 1, org_type: getFromStorage("orgType", ""), mfgType: getFromStorage("mfgType", ""), _raw: null }];

    useEffect(() => {
        if (open) {
            setView("orgs");
            setSelectedOrg(null);
            fetchOrgs();
            fetchActiveMfgTypes();
        }
    }, [open, fetchOrgs, fetchActiveMfgTypes]);

    const openAddOrg = () => {
        fetchActiveMfgTypes();
        setOrgForm({ companyName: "", email: "", mobile: "", workspace: "", location: "", gstNumber: "", mfgType: "", mfgTypeId: null });
        setOrgDialog({ open: true, mode: "add", data: null });
    };
    const openEditOrg = (org) => {
        fetchActiveMfgTypes();
        const r = org._raw || {};
        const rawType = r.mfgType || r.mfg_type || org.mfgType || "";
        setOrgForm({
            companyName: r.companyName || org.name || "",
            email: r.email || org.email || "",
            mobile: r.mobile || org.phone || "",
            workspace: r.workspace || "",
            location: r.location || (org.location !== "—" ? org.location : "") || "",
            gstNumber: r.gstNumber || "",
            mfgType: rawType,
            mfgTypeId: r.mfgTypeId || r.mfg_type_id || org.mfgTypeId || null
        });
        setOrgDialog({ open: true, mode: "edit", data: org });
    };

    const handleSaveOrg = async () => {
        if (!orgForm.companyName) {
            alert("Please enter Organization Name");
            return;
        }
        if (!orgForm.mfgType) {
            alert("Please select MFG Type");
            return;
        }
        setOrgSaving(true);
        try {
            if (orgDialog.mode === "add") { await API.post("/token/users/sysaccount/savesysaccount", orgForm); }
            else { const id = orgDialog.data?.orgId; try { await API.put(`/token/users/sysaccount/${id}`, orgForm); } catch { await API.post("/token/users/sysaccount/savesysaccount", { ...orgForm, account_id: id }); } }
            setOrgDialog({ open: false, mode: "add", data: null });
            window.dispatchEvent(new Event("orgListChanged"));
            fetchOrgs();
        } catch { alert("Failed to save organisation"); }
        finally { setOrgSaving(false); }
    };

    const handleDeleteOrg = async (org) => {
        try { await API.delete(`/token/users/sysaccount/${org.orgId}`); } catch { }
        setOrgs(prev => prev.filter(o => o.orgId !== org.orgId)); setDeleteConfirm(null);
    };

    const handleOrgSetup = (org) => { setSelectedOrg(org); setView("orgSetup"); };
    const handleOrgTypeSet = (org) => { setTypeDialogOrg(org); };
    const handleOrgTypeSaved = (newType) => {
        setOrgs(prev => prev.map(o => o.orgId === typeDialogOrg.orgId ? { ...o, org_type: newType } : o));
        const isCurrentOrg =
            String(typeDialogOrg?.orgId) === String(accountId) ||
            _smIsSuperAdmin ||
            !accountId ||
            accountId === "0" ||
            accountId === "1";
        if (isCurrentOrg) {
            setAuthItem("orgType", newType);
            window.dispatchEvent(new Event("orgTypeChanged"));
            window.dispatchEvent(new Event("orgSetupChanged"));
        }
        setTypeDialogOrg(null);
    };

    const ORG_TYPE_META = {
        B2B: { label: "Enterprise Sales", color: "#2563EB", bg: "#EFF6FF" },
        "Enterprise Sales": { label: "Enterprise Sales", color: "#2563EB", bg: "#EFF6FF" },
        B2C: { label: "Retail Sales", color: "#059669", bg: "#ECFDF5" },
        "Retail Sales": { label: "Retail Sales", color: "#059669", bg: "#ECFDF5" },
        Marketing: { label: "Marketing", color: "#4F46E5", bg: "#EEF2FF" },
    };

    if (!open) return null;
    const headerSubtitle = view === "orgSetup" ? `${selectedOrg?.name} · Org ID: ${selectedOrg?.orgId}` : "Manage your BizCore workspace & configuration";

    return (
        <>
            <Box onClick={onClose} sx={{ position: "fixed", inset: 0, zIndex: 1400, background: "rgba(10,14,30,0.68)", backdropFilter: "blur(8px)" }} />
            <Box sx={{ position: "fixed", inset: 0, zIndex: 1401, display: "flex", alignItems: "center", justifyContent: "center", p: { xs: 1.5, md: 3 }, pointerEvents: "none" }}>
                <Box onClick={e => e.stopPropagation()} sx={{ pointerEvents: "all", background: "#F8FAFC", borderRadius: "22px", width: 1080, maxWidth: "100%", maxHeight: "92vh", overflow: "hidden", boxShadow: "0 32px 90px rgba(15,23,42,0.34)", border: "1px solid rgba(255,255,255,0.16)", display: "flex", flexDirection: "column" }}>
                    <Box sx={{ background: "linear-gradient(125deg,#DBEAFE 0%,#EEF2FF 50%,#D1FAE5 100%)", px: { xs: 2.5, md: 3.5 }, py: 2.25, display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative", borderBottom: "2px solid transparent", borderImage: "linear-gradient(90deg, #0284C7 0%, #4F46E5 50%, #10B981 100%) 1" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                            {view === "orgSetup" && (<IconButton onClick={() => { setView("orgs"); setSelectedOrg(null); }} size="small" sx={{ color: "#334155", background: "rgba(255,255,255,0.8)", border: "1px solid rgba(15,23,42,0.08)", borderRadius: "9px", mr: 0.5, "&:hover": { color: "#0F172A", background: "#FFFFFF" } }}><ArrowBackIcon sx={{ fontSize: 17 }} /></IconButton>)}
                            <Box sx={{ width: 40, height: 40, borderRadius: "12px", background: "linear-gradient(135deg, #0284C7 0%, #4F46E5 55%, #10B981 100%)", boxShadow: "0 6px 16px rgba(79, 70, 229, 0.28)", display: "flex", alignItems: "center", justifyContent: "center" }}><SettingsIcon sx={{ color: "#fff", fontSize: 20 }} /></Box>
                            <Box>
                                <Typography sx={{ fontSize: 18, fontWeight: 900, color: "#0F172A", letterSpacing: "-0.015em" }}>
                                    {view === "orgSetup" ? "Organisation Setup" : mode === "setup" ? "Workspace Setup" : "Organisation Settings"}
                                </Typography>
                                <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#475569" }}>{headerSubtitle}</Typography>
                            </Box>
                        </Box>
                        <IconButton onClick={onClose} sx={{ width: 34, height: 34, borderRadius: "10px", color: "#334155", background: "rgba(255,255,255,0.82)", border: "1px solid rgba(15,23,42,0.08)", "&:hover": { color: "#DC2626", background: "#FEE2E2", borderColor: "#FCA5A5" } }}><CloseIcon sx={{ fontSize: 18 }} /></IconButton>
                    </Box>
                    <Box sx={{ overflow: "auto", flex: 1 }}>
                        {view === "orgSetup" && selectedOrg ? (<OrgSetupPanel org={selectedOrg} onBack={() => { setView("orgs"); setSelectedOrg(null); }} />) : (
                            <Box sx={{ p: 3 }}>
                                {mode === "settings" && (
                                    <>
                                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                                            <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#94A3B8", textTransform: "uppercase", letterSpacing: "0.09em" }}>Organisations</Typography>
                                            <Button size="small" startIcon={<AddIcon sx={{ fontSize: 14 }} />} variant="contained" onClick={openAddOrg} sx={{ textTransform: "none", borderRadius: "8px", background: "linear-gradient(135deg,#1E40AF,#2563EB)", fontSize: 12, fontWeight: 700, px: 1.8, py: 0.5, boxShadow: "0 2px 8px rgba(37,99,235,0.35)", "&:hover": { background: "linear-gradient(135deg,#1E3A8A,#1D4ED8)" } }}>Add Organisation</Button>
                                        </Box>
                                        {orgsLoading && <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}><CircularProgress size={26} sx={{ color: "#3B82F6" }} /></Box>}
                                        {!orgsLoading && orgsError && <Box sx={{ p: 2, background: "#FEF2F2", borderRadius: "10px", border: "1px solid #FECACA", mb: 2 }}><Typography sx={{ fontSize: 12.5, color: "#DC2626" }}>{orgsError}</Typography><Button size="small" onClick={fetchOrgs} sx={{ mt: 0.5, textTransform: "none", fontSize: 12, color: "#3B82F6" }}>Retry</Button></Box>}
                                        {!orgsLoading && orgs.length > 0 && (
                                            <Box sx={{ background: "#fff", borderRadius: "14px", border: "1px solid #E2E8F0", overflow: "hidden", mb: 3 }}>
                                                <Table size="small">
                                                    <TableHead><TableRow sx={{ background: "#F8FAFC", "& th": { fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", py: 1.5, borderBottom: "1px solid #E2E8F0" } }}><TableCell>Organisation</TableCell><TableCell>Email</TableCell><TableCell>Location</TableCell><TableCell>Org Type</TableCell><TableCell>MFG Type</TableCell><TableCell align="center">Users</TableCell><TableCell align="center">Status</TableCell><TableCell align="center">Action</TableCell></TableRow></TableHead>
                                                    <TableBody>
                                                        {orgs.map((org, i) => {
                                                            const initials = (org.name || "O").charAt(0).toUpperCase();
                                                            const typeKeys = org.org_type ? org.org_type.split(",").map(s => s.trim()).filter(Boolean) : [];
                                                            const COLORS = ["linear-gradient(135deg,#3B82F6,#1E40AF)", "linear-gradient(135deg,#8B5CF6,#5B21B6)", "linear-gradient(135deg,#059669,#065f46)", "linear-gradient(135deg,#D97706,#92400E)"];
                                                            return (
                                                                <TableRow key={org.orgId || i} sx={{ "&:hover": { background: "#F8FAFC" }, "& td": { py: 1.5, fontSize: 13, borderBottom: "1px solid #F1F5F9" } }}>
                                                                    <TableCell><Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}><Box sx={{ width: 36, height: 36, borderRadius: "10px", background: COLORS[i % COLORS.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 900, color: "#fff", flexShrink: 0 }}>{initials}</Box><Box><Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#0F172A" }}>{org.name}</Typography><Typography sx={{ fontSize: 11, color: "#94A3B8" }}>ID: {org.orgId}</Typography></Box></Box></TableCell>
                                                                    <TableCell sx={{ color: "#3B82F6", fontSize: 12.5 }}>{org.email || "—"}</TableCell>
                                                                    <TableCell sx={{ color: "#64748B", fontSize: 12.5 }}>{org.location || "—"}</TableCell>
                                                                    <TableCell><Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>{typeKeys.length > 0 ? typeKeys.map(k => { const m = ORG_TYPE_META[k]; return m ? (<Chip key={k} label={m.label} size="small" onClick={() => handleOrgTypeSet(org)} sx={{ background: m.bg, color: m.color, fontWeight: 700, fontSize: 10, height: 20, cursor: "pointer", border: `1px solid ${m.color}30` }} />) : null; }) : (<Box onClick={() => handleOrgTypeSet(org)} sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, px: 1.2, py: 0.4, borderRadius: "6px", cursor: "pointer", background: "#FFF7ED", border: "1px solid #FED7AA", color: "#C2410C", fontSize: 11, fontWeight: 700, transition: "all 0.15s", "&:hover": { background: "#FFEDD5" } }}><AddIcon sx={{ fontSize: 12 }} /> Set Type</Box>)}</Box></TableCell>
                                                                    <TableCell>
                                                                        {org.mfgType ? (
                                                                            (() => {
                                                                                const rawType = (org.mfgType || "").toUpperCase();
                                                                                const label = rawType === "DISCRETE" ? "Discrete" : rawType === "PROCESS" ? "Process" : rawType === "PROJECT" ? "Project" : org.mfgType;
                                                                                const meta = rawType === "PROJECT"
                                                                                    ? { bg: "#F5F3FF", color: "#7C3AED", border: "#DDD6FE" }
                                                                                    : rawType === "PROCESS"
                                                                                        ? { bg: "#FFFBEB", color: "#D97706", border: "#FDE68A" }
                                                                                        : rawType === "DISCRETE"
                                                                                            ? { bg: "#EFF6FF", color: "#1D4ED8", border: "#BFDBFE" }
                                                                                            : { bg: "#FFF7ED", color: "#EA580C", border: "#FED7AA" };
                                                                                return (
                                                                                    <Chip
                                                                                        label={label}
                                                                                        size="small"
                                                                                        sx={{
                                                                                            background: meta.bg,
                                                                                            color: meta.color,
                                                                                            fontWeight: 700,
                                                                                            fontSize: 10.5,
                                                                                            height: 20,
                                                                                            border: `1px solid ${meta.border}`,
                                                                                        }}
                                                                                    />
                                                                                );
                                                                            })()
                                                                        ) : (
                                                                            <Typography sx={{ color: "#94A3B8", fontSize: 12 }}>—</Typography>
                                                                        )}
                                                                    </TableCell>
                                                                    <TableCell align="center"><Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }}>{org.users || "—"}</Typography></TableCell>
                                                                    <TableCell align="center"><Chip label={org.status || "Active"} size="small" sx={{ background: org.status === "Inactive" ? "#F1F5F9" : "#DCFCE7", color: org.status === "Inactive" ? "#64748B" : "#15803D", fontWeight: 700, fontSize: 10.5, height: 20 }} /></TableCell>
                                                                    <TableCell align="center">
                                                                        <Box sx={{ display: "flex", gap: 0.8, justifyContent: "center", alignItems: "center" }}>
                                                                            <Tooltip title="Edit Organisation"><IconButton size="small" onClick={() => openEditOrg(org)} sx={{ p: 0.7, color: "#3B82F6", background: "#EFF6FF", borderRadius: "7px", border: "1px solid #BFDBFE", "&:hover": { background: "#DBEAFE" } }}><EditIcon sx={{ fontSize: 14 }} /></IconButton></Tooltip>
                                                                            <Button size="small" variant="contained" onClick={() => handleOrgSetup(org)} sx={{ textTransform: "none", borderRadius: "8px", background: "linear-gradient(135deg,#1E40AF,#2563EB)", fontSize: 12, fontWeight: 700, px: 1.8, py: 0.6, whiteSpace: "nowrap" }}>Org Setup →</Button>
                                                                            {canEditDelete && (<Tooltip title="Delete Organisation"><IconButton size="small" onClick={() => setDeleteConfirm(org)} sx={{ p: 0.7, color: "#EF4444", background: "#FEF2F2", borderRadius: "7px", border: "1px solid #FECACA", "&:hover": { background: "#FEE2E2" } }}><DeleteIcon sx={{ fontSize: 14 }} /></IconButton></Tooltip>)}
                                                                        </Box>
                                                                    </TableCell>
                                                                </TableRow>
                                                            );
                                                        })}
                                                    </TableBody>
                                                </Table>
                                            </Box>
                                        )}
                                    </>
                                )}
                                {mode === "setup" && (() => {
                                    const isAdminOrSuper = isAdminOrSuperAdmin();
                                    const ALL_SETUP_ITEMS = [
                                        { label: "Users", cat: "access", icon: <ManageAccountsIcon sx={{ fontSize: 18, color: "#2563EB" }} />, desc: "Manage team members and permissions", pageKey: "users", color: "#2563EB", bg: "#EFF6FF", adminOnly: false },
                                        { label: "Alerts", cat: "automation", icon: <NotificationsActiveIcon sx={{ fontSize: 18, color: "#DC2626" }} />, desc: "Configure system alerts, notification rules & trigger criteria", pageKey: "alerts", color: "#DC2626", bg: "#FEF2F2", adminOnly: false },
                                        { label: "Approval Hierarchy", cat: "access", icon: <GroupsIcon sx={{ fontSize: 18, color: "#DB2777" }} />, desc: "Build named approval hierarchies used across modules", pageKey: "approval-hierarchy", color: "#DB2777", bg: "#FDF2F8", adminOnly: false },
                                        { label: "Approval Level", cat: "access", icon: <AccountTreeIcon sx={{ fontSize: 18, color: "#0D9488" }} />, desc: "Manage levels used to filter employees in hierarchy setups", pageKey: "level-master", color: "#0D9488", bg: "#F0FDFA", adminOnly: false },
                                        { label: "Approval Role", cat: "access", icon: <ManageAccountsIcon sx={{ fontSize: 18, color: "#4F46E5" }} />, desc: "Manage roles used to filter employees in hierarchy setups", pageKey: "role-master", color: "#4F46E5", bg: "#EEF2FF", adminOnly: false },
                                        { label: "Business Unit", cat: "access", icon: <AccountTreeIcon sx={{ fontSize: 18, color: "#0D9488" }} />, desc: "Manage business units and structure", pageKey: "business-unit", color: "#0D9488", bg: "#F0FDFA", adminOnly: false },
                                        { label: "Calendar Rules", cat: "sales", icon: <CalendarMonthIcon sx={{ fontSize: 18, color: "#7C3AED" }} />, desc: "Configure working calendar schedules, shifts & business rules", pageKey: "calendar-rules", color: "#7C3AED", bg: "#F5F3FF", adminOnly: false },
                                        { label: "Currency Settings", cat: "sales", icon: <CurrencyExchangeIcon sx={{ fontSize: 18, color: "#0891B2" }} />, desc: "Manage currencies, exchange rates & base currency", pageKey: "currency-settings", color: "#0891B2", bg: "#ECFEFF", adminOnly: false },
                                        { label: "Customers", cat: "sales", icon: <PeopleAltIcon sx={{ fontSize: 18, color: "#1D4ED8" }} />, desc: "Manage customer directory, accounts & terms", pageKey: "customers", color: "#1D4ED8", bg: "#EFF6FF", adminOnly: false },
                                        { label: "Department", cat: "access", icon: <AccountTreeIcon sx={{ fontSize: 18, color: "#0284C7" }} />, desc: "Manage company departments & structure", pageKey: "department", color: "#0284C7", bg: "#F0F9FF", adminOnly: false },
                                        { label: "Document Sequence", cat: "automation", icon: <TagIcon sx={{ fontSize: 18, color: "#EF4444" }} />, desc: "Configure automated document numbering sequences", pageKey: "document-sequence", color: "#EF4444", bg: "#FEF2F2", adminOnly: false },
                                        { label: "Geography", cat: "sales", icon: <PublicIcon sx={{ fontSize: 18, color: "#0369A1" }} />, desc: "Manage countries, states and cities", pageKey: "geography", color: "#0369A1", bg: "#F0F9FF", adminOnly: false },
                                        { label: "Lead & Deal Template For Mobile App", cat: "automation", icon: <DescriptionIcon sx={{ fontSize: 18, color: "#1D4ED8" }} />, desc: "Configure proposals, quotation slips & print blueprints", pageKey: "lead-deal-template", color: "#1D4ED8", bg: "#EFF6FF", adminOnly: false },
                                        { label: "Lead Sources", cat: "sales", icon: <TrackChangesIcon sx={{ fontSize: 18, color: "#EA580C" }} />, desc: "Manage lead source channels & attribution", pageKey: "lead-source", color: "#EA580C", bg: "#FFF7ED", adminOnly: false },
                                        { label: "Meeting Plugins", cat: "automation", icon: <VideoCallIcon sx={{ fontSize: 18, color: "#0891B2" }} />, desc: "Partner portal & video meeting integrations", pageKey: "partner-portal", color: "#0891B2", bg: "#ECFEFF", adminOnly: false },
                                        { label: "Menu Access Control", cat: "access", icon: <SecurityIcon sx={{ fontSize: 18, color: "#2563EB" }} />, desc: "Role-based menu permissions & visibility control", pageKey: "menu-access-control", color: "#2563EB", bg: "#EFF6FF", adminOnly: true },
                                        { label: "Pipeline Setup", cat: "sales", icon: <SettingsIcon sx={{ fontSize: 18, color: "#8B5CF6" }} />, desc: "Configure enterprise & retail sales pipeline stages", pageKey: "pipeline", color: "#8B5CF6", bg: "#F5F3FF", adminOnly: false },
                                        { label: "Tasks", cat: "sales", icon: <TaskAltIcon sx={{ fontSize: 18, color: "#059669" }} />, desc: "Manage operational tasks, assignments & reminders", pageKey: "tasks", color: "#059669", bg: "#ECFDF5", adminOnly: false },
                                        { label: "Templates", cat: "automation", icon: <EmailIcon sx={{ fontSize: 18, color: "#2563EB" }} />, desc: "Configure email, notification & document templates", pageKey: "templates", color: "#2563EB", bg: "#EFF6FF", adminOnly: false },
                                        { label: "Time Zone", cat: "sales", icon: <PublicIcon sx={{ fontSize: 18, color: "#4F46E5" }} />, desc: "Set local time zone, date & time display format", pageKey: "timezone-settings", color: "#4F46E5", bg: "#EEF2FF", adminOnly: false },
                                        { label: "Upload Management", cat: "automation", icon: <CloudUploadIcon sx={{ fontSize: 18, color: "#16A34A" }} />, desc: "Bulk import records and track upload history", pageKey: "upload-management", color: "#16A34A", bg: "#F0FDF4", adminOnly: false },
                                        { label: "Webhook", cat: "automation", icon: <WebhookIcon sx={{ fontSize: 18, color: "#D97706" }} />, desc: "Configure outbound event webhook endpoints", pageKey: "webhook", color: "#D97706", bg: "#FFFBEB", adminOnly: false },
                                    ];

                                    const SETUP_CATEGORIES = [
                                        { key: "all", label: "All Modules", short: "Module", color: "#4F46E5", bg: "#EEF2FF" },
                                        { key: "access", label: "Org & Access", short: "Org & Access", color: "#0284C7", bg: "#E0F2FE" },
                                        { key: "sales", label: "Workspace & Masters", short: "Masters", color: "#059669", bg: "#ECFDF5" },
                                        { key: "automation", label: "Templates & Integrations", short: "Templates", color: "#D97706", bg: "#FFFBEB" },
                                    ];

                                    const roleVisible = ALL_SETUP_ITEMS.filter(item => !item.adminOnly || isAdminOrSuper);
                                    const query = setupSearch.trim().toLowerCase();
                                    const filteredItems = roleVisible
                                        .filter(item => setupCategory === "all" || item.cat === setupCategory)
                                        .filter(item => !query || item.label.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query))
                                        .sort((a, b) => {
                                            const isAUser = (a.pageKey === "users" || a.label.toLowerCase() === "users");
                                            const isBUser = (b.pageKey === "users" || b.label.toLowerCase() === "users");
                                            if (isAUser) return -1;
                                            if (isBUser) return 1;
                                            return a.label.localeCompare(b.label, undefined, { sensitivity: "base" });
                                        });

                                    const renderSetupCard = (item, i) => {
                                        const catMeta = SETUP_CATEGORIES.find(c => c.key === item.cat) || SETUP_CATEGORIES[0];
                                        return (
                                            <Box
                                                key={item.pageKey || i}
                                                onClick={() => {
                                                    if (item.openModal) {
                                                        onClose();
                                                        if (onOpenTimeZone) onOpenTimeZone();
                                                    } else {
                                                        doNavigate(item.pageKey);
                                                    }
                                                }}
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    justifyContent: "space-between",
                                                    p: 1.65,
                                                    borderRadius: "16px",
                                                    cursor: "pointer",
                                                    background: `linear-gradient(125deg, ${item.color}22 0%, rgba(255, 255, 255, 0.92) 48%, ${item.color}2C 100%)`,
                                                    border: `1px solid ${item.color}42`,
                                                    borderLeft: `4.5px solid ${item.color}`,
                                                    boxShadow: `0 4px 14px -4px ${item.color}20`,
                                                    transition: "all 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
                                                    position: "relative",
                                                    "&:hover": {
                                                        background: `linear-gradient(125deg, ${item.color}32 0%, rgba(255, 255, 255, 0.95) 50%, ${item.color}3E 100%)`,
                                                        borderColor: `${item.color}88`,
                                                        borderLeftColor: item.color,
                                                        transform: "translateY(-3px)",
                                                        boxShadow: `0 12px 28px -6px ${item.color}3A`,
                                                        "& .setup-arrow": {
                                                            transform: "translateX(3px)",
                                                            background: item.color,
                                                            borderColor: item.color,
                                                            color: "#FFFFFF",
                                                        },
                                                    },
                                                }}
                                            >
                                                {/* Top Header: Circular Icon + Title & Category Pill + Action Arrow */}
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.35 }}>
                                                    <Box sx={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: "50%",
                                                        background: `${item.color}22`,
                                                        border: `1.5px solid ${item.color}3C`,
                                                        display: "flex",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        flexShrink: 0,
                                                        boxShadow: `0 2px 8px ${item.color}1E`,
                                                    }}>
                                                        {item.icon}
                                                    </Box>
                                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                                        <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0F172A", lineHeight: 1.25, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                            {item.label}
                                                        </Typography>
                                                        <Box
                                                            component="span"
                                                            sx={{
                                                                display: "inline-flex",
                                                                alignItems: "center",
                                                                mt: 0.4,
                                                                px: 0.85,
                                                                py: 0.15,
                                                                borderRadius: "6px",
                                                                background: `${item.color}1C`,
                                                                border: `1px solid ${item.color}28`,
                                                                color: item.color,
                                                                fontSize: 9.5,
                                                                fontWeight: 800,
                                                                letterSpacing: "0.02em",
                                                                lineHeight: 1.2,
                                                            }}
                                                        >
                                                            {catMeta.short}
                                                        </Box>
                                                    </Box>
                                                    <Box
                                                        className="setup-arrow"
                                                        sx={{
                                                            width: 26,
                                                            height: 26,
                                                            borderRadius: "50%",
                                                            background: "rgba(255, 255, 255, 0.88)",
                                                            border: `1px solid ${item.color}38`,
                                                            color: item.color,
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            fontSize: 12.5,
                                                            fontWeight: 800,
                                                            flexShrink: 0,
                                                            transition: "all 0.18s ease",
                                                        }}
                                                    >
                                                        →
                                                    </Box>
                                                </Box>

                                                {/* Inner Frosted Description Strip */}
                                                <Box sx={{
                                                    mt: 1.15,
                                                    px: 1.25,
                                                    py: 0.75,
                                                    borderRadius: "10px",
                                                    background: "rgba(255, 255, 255, 0.80)",
                                                    border: "1px solid rgba(255, 255, 255, 0.92)",
                                                }}>
                                                    <Typography
                                                        title={item.desc}
                                                        sx={{
                                                            fontSize: 11,
                                                            fontWeight: 500,
                                                            color: "#334155",
                                                            lineHeight: 1.38,
                                                            minHeight: "30px",
                                                            display: "-webkit-box",
                                                            WebkitLineClamp: 2,
                                                            WebkitBoxOrient: "vertical",
                                                            overflow: "hidden",
                                                        }}
                                                    >
                                                        {item.desc}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        );
                                    };

                                    return (
                                        <>
                                            {/* Search & Title Bar */}
                                            <Box sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                mb: 1.75,
                                                gap: 2,
                                                flexWrap: "wrap",
                                                p: 1.75,
                                                borderRadius: "16px",
                                                background: "linear-gradient(125deg, rgba(79,70,229,0.09) 0%, rgba(255,255,255,0.95) 52%, rgba(16,185,129,0.09) 100%)",
                                                border: "1px solid #C7D2FE",
                                                boxShadow: "0 4px 16px -4px rgba(79, 70, 229, 0.10)",
                                            }}>
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                                                    <Box sx={{
                                                        width: 36, height: 36, borderRadius: "10px",
                                                        background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
                                                        display: "flex", alignItems: "center", justifyContent: "center",
                                                        boxShadow: "0 4px 12px rgba(79, 70, 229, 0.28)",
                                                    }}>
                                                        <SettingsSuggestIcon sx={{ color: "#fff", fontSize: 19 }} />
                                                    </Box>
                                                    <Box>
                                                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.9 }}>
                                                            <Typography sx={{ fontSize: 13, fontWeight: 900, color: "#0F172A", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                                                                Configuration
                                                            </Typography>
                                                            <Box component="span" sx={{
                                                                px: 1.1, py: 0.2, borderRadius: "9999px",
                                                                background: "#EEF2FF", border: "1px solid #C7D2FE",
                                                                color: "#4338CA", fontSize: 11, fontWeight: 800,
                                                            }}>
                                                                {filteredItems.length}
                                                            </Box>
                                                        </Box>
                                                        <Typography sx={{ fontSize: 11, color: "#64748B", fontWeight: 500, mt: 0.2 }}>
                                                            {setupSearch ? `Showing ${filteredItems.length} of ${roleVisible.length} modules` : "Browse by category or search BizCore configuration modules"}
                                                        </Typography>
                                                    </Box>
                                                </Box>

                                                <Box sx={{ width: { xs: "100%", sm: 360, md: 410 } }}>
                                                    <TextField
                                                        fullWidth
                                                        placeholder="Search users, pipelines, templates, roles..."
                                                        value={setupSearch}
                                                        onChange={e => setSetupSearch(e.target.value)}
                                                        autoComplete="off"
                                                        InputProps={{
                                                            startAdornment: (
                                                                <InputAdornment position="start">
                                                                    <SearchIcon sx={{ fontSize: 18, color: "#4F46E5" }} />
                                                                </InputAdornment>
                                                            ),
                                                            endAdornment: setupSearch ? (
                                                                <InputAdornment position="end">
                                                                    <IconButton size="small" onClick={() => setSetupSearch("")} sx={{ width: 22, height: 22, background: "#FEE2E2", color: "#DC2626", "&:hover": { background: "#FECACA" } }}>
                                                                        <CloseIcon sx={{ fontSize: 12 }} />
                                                                    </IconButton>
                                                                </InputAdornment>
                                                            ) : null,
                                                        }}
                                                        sx={{
                                                            "& .MuiOutlinedInput-root": {
                                                                borderRadius: "9999px",
                                                                background: "#F8FAFF",
                                                                fontSize: 13,
                                                                fontWeight: 600,
                                                                color: "#0F172A",
                                                                height: 40,
                                                                px: 1.5,
                                                                "& fieldset": { borderColor: "#C7D2FE" },
                                                                "&:hover fieldset": { borderColor: "#818CF8" },
                                                                "&.Mui-focused": {
                                                                    background: "#FFFFFF",
                                                                    boxShadow: "0 0 0 3px rgba(79, 70, 229, 0.14)",
                                                                },
                                                                "&.Mui-focused fieldset": { borderColor: "#4F46E5", borderWidth: "1.5px" },
                                                                "& input::placeholder": { color: "#64748B", opacity: 0.85, fontSize: 12.5, fontWeight: 500 },
                                                            },
                                                        }}
                                                    />
                                                </Box>
                                            </Box>

                                            {/* Category Filter Pills */}
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.85, flexWrap: "wrap", mb: 2.25 }}>
                                                {SETUP_CATEGORIES.map(cat => {
                                                    const count = cat.key === "all"
                                                        ? roleVisible.length
                                                        : roleVisible.filter(item => item.cat === cat.key).length;
                                                    const active = setupCategory === cat.key;
                                                    return (
                                                        <Box
                                                            key={cat.key}
                                                            onClick={() => setSetupCategory(cat.key)}
                                                            sx={{
                                                                display: "inline-flex", alignItems: "center", gap: 0.75,
                                                                px: 1.5, py: 0.7, borderRadius: "9999px", cursor: "pointer",
                                                                background: active ? `linear-gradient(135deg, ${cat.color}, ${cat.color}DD)` : cat.bg,
                                                                color: active ? "#FFFFFF" : cat.color,
                                                                border: `1px solid ${active ? cat.color : `${cat.color}40`}`,
                                                                boxShadow: active ? `0 4px 12px ${cat.color}38` : `0 1px 4px ${cat.color}12`,
                                                                transition: "all 0.16s ease",
                                                                userSelect: "none",
                                                                "&:hover": !active ? { background: `${cat.color}20`, borderColor: cat.color, transform: "translateY(-1px)" } : {},
                                                            }}
                                                        >
                                                            <Box sx={{ width: 7, height: 7, borderRadius: "50%", background: active ? "#FFFFFF" : cat.color }} />
                                                            <Typography sx={{ fontSize: 12, fontWeight: 700, lineHeight: 1 }}>{cat.label}</Typography>
                                                            <Box sx={{
                                                                px: 0.75, py: 0.15, borderRadius: "9999px",
                                                                background: active ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.85)",
                                                                fontSize: 10.5, fontWeight: 800,
                                                                color: active ? "#FFFFFF" : cat.color,
                                                                lineHeight: 1.1,
                                                            }}>
                                                                {count}
                                                            </Box>
                                                        </Box>
                                                    );
                                                })}
                                            </Box>

                                            {/* Grid Content */}
                                            {filteredItems.length === 0 ? (
                                                <Box sx={{ p: 5, textAlign: "center", background: "#FFFFFF", borderRadius: "16px", border: "1px dashed #CBD5E1" }}>
                                                    <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#475569" }}>
                                                        No configuration modules found
                                                    </Typography>
                                                    <Typography sx={{ fontSize: 12, color: "#94A3B8", mt: 0.5, mb: 1.5 }}>
                                                        No results matching "{setupSearch}"
                                                    </Typography>
                                                    <Button size="small" variant="outlined" onClick={() => { setSetupSearch(""); setSetupCategory("all"); }} sx={{ textTransform: "none", borderRadius: "9999px", fontWeight: 700, borderColor: "#4F46E5", color: "#4F46E5" }}>
                                                        Reset Filters
                                                    </Button>
                                                </Box>
                                            ) : setupCategory === "all" && !query ? (
                                                <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                                                    {SETUP_CATEGORIES.filter(c => c.key !== "all").map(section => {
                                                        const sectionItems = filteredItems.filter(it => it.cat === section.key);
                                                        if (sectionItems.length === 0) return null;
                                                        return (
                                                            <Box key={section.key}>
                                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.25 }}>
                                                                    <Box sx={{ width: 9, height: 9, borderRadius: "50%", background: section.color }} />
                                                                    <Typography sx={{ fontSize: 11.5, fontWeight: 800, color: "#334155", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                                                                        {section.label}
                                                                    </Typography>
                                                                    <Box sx={{ px: 0.9, py: 0.1, borderRadius: "9999px", background: section.bg, color: section.color, fontSize: 10.5, fontWeight: 800 }}>
                                                                        {sectionItems.length}
                                                                    </Box>
                                                                    <Box sx={{ flex: 1, height: "1px", background: "#E2E8F0", ml: 0.5 }} />
                                                                </Box>
                                                                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 1.4 }}>
                                                                    {sectionItems.map((item, i) => renderSetupCard(item, i))}
                                                                </Box>
                                                            </Box>
                                                        );
                                                    })}
                                                </Box>
                                            ) : (
                                                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 1.4 }}>
                                                    {filteredItems.map((item, i) => renderSetupCard(item, i))}
                                                </Box>
                                            )}
                                        </>
                                    );
                                })()}
                            </Box>
                        )}
                    </Box>
                </Box>
            </Box>

            {/* Add/Edit Org Dialog */}
            <Dialog open={orgDialog.open} onClose={() => setOrgDialog({ open: false, mode: "add", data: null })} maxWidth="sm" fullWidth sx={{ zIndex: 1600 }} PaperProps={{ sx: { borderRadius: "16px", overflow: "hidden" } }}>
                <Box sx={{ background: "linear-gradient(135deg,#1E293B,#1E3A8A)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                        <Box sx={{ width: 34, height: 34, borderRadius: "9px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}><BusinessIcon sx={{ color: "#fff", fontSize: 18 }} /></Box>
                        <Box><Typography sx={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>{orgDialog.mode === "add" ? "Add Organisation" : "Edit Organisation"}</Typography><Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.5)", mt: 0.2 }}>{orgDialog.mode === "add" ? "Create a new organisation account" : `Editing: ${orgDialog.data?.name}`}</Typography></Box>
                    </Box>
                    <IconButton onClick={() => setOrgDialog({ open: false, mode: "add", data: null })} sx={{ color: "rgba(255,255,255,0.7)" }}><CloseIcon /></IconButton>
                </Box>
                <DialogContent sx={{ p: 3, background: "#F8FAFC" }}>
                    <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                        {[{ key: "companyName", label: "Organization Name", full: true, req: true, placeholder: "e.g. Tor Technologies Pvt Ltd" }, { key: "email", label: "Email", placeholder: "contact@company.com" }, { key: "mobile", label: "Mobile / Phone", placeholder: "+91 XXXXX XXXXX" }, { key: "workspace", label: "Workspace / Website", placeholder: "crm.company.com" }, { key: "location", label: "Location / City", placeholder: "e.g. Mumbai / New Delhi" }, { key: "gstNumber", label: "GST Number", placeholder: "22AAAAA0000A1Z5" }].map(f => (
                            <Box key={f.key} sx={f.full ? { gridColumn: "1 / -1" } : {}}>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", mb: 0.5, letterSpacing: "0.04em" }}>{f.label}{f.req && <span style={{ color: "#EF4444", marginLeft: 3 }}>*</span>}</Typography>
                                <TextField fullWidth size="small" value={orgForm[f.key] || ""} onChange={e => setOrgForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder || ""} sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "13px", "& fieldset": { borderColor: "#E2E8F0" }, "&:hover fieldset": { borderColor: "#94A3B8" }, "&.Mui-focused fieldset": { borderColor: "#3B82F6", borderWidth: "2px" } } }} />
                            </Box>
                        ))}
                        <Box sx={{ gridColumn: "1 / -1" }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5 }}>
                                <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                                    MFG Type <span style={{ color: "#EF4444", marginLeft: 3 }}>*</span>
                                </Typography>
                                <Typography
                                    onClick={() => setMfgModalOpen(true)}
                                    sx={{
                                        fontSize: 11,
                                        color: "#EA580C",
                                        fontWeight: 700,
                                        cursor: "pointer",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: 0.3,
                                        "&:hover": { textDecoration: "underline" }
                                    }}
                                >
                                    <AddIcon sx={{ fontSize: 13 }} /> Manage Types
                                </Typography>
                            </Box>
                            <FormControl fullWidth size="small">
                                <Select
                                    value={(() => {
                                        if (!orgForm.mfgType) return "";
                                        const raw = (orgForm.mfgType || "").toString().trim().toUpperCase();
                                        const found = activeMfgTypes.find(m =>
                                            (m.mfgTypeCode || "").toUpperCase() === raw ||
                                            (m.mfgTypeName || "").toUpperCase() === raw ||
                                            (orgForm.mfgTypeId && m.id === orgForm.mfgTypeId)
                                        );
                                        return found ? found.mfgTypeName : orgForm.mfgType;
                                    })()}
                                    onChange={e => {
                                        const val = e.target.value;
                                        const matched = activeMfgTypes.find(m => m.mfgTypeName === val || m.mfgTypeCode === val);
                                        setOrgForm(p => ({
                                            ...p,
                                            mfgType: val,
                                            mfgTypeId: matched ? matched.id : null
                                        }));
                                    }}
                                    displayEmpty
                                    MenuProps={{
                                        sx: { zIndex: 1700 },
                                        PaperProps: {
                                            sx: {
                                                zIndex: 1700,
                                                maxHeight: 280,
                                                borderRadius: "10px",
                                                boxShadow: "0 10px 30px rgba(0,0,0,0.25)"
                                            }
                                        }
                                    }}
                                    sx={{
                                        borderRadius: "8px",
                                        fontSize: "13px",
                                        background: "#fff",
                                        "& fieldset": { borderColor: "#E2E8F0" },
                                        "&:hover fieldset": { borderColor: "#94A3B8" },
                                        "&.Mui-focused fieldset": { borderColor: "#3B82F6", borderWidth: "2px" }
                                    }}
                                >
                                    <MenuItem value="" disabled sx={{ color: "#94A3B8", fontSize: 13 }}>
                                        <em>[ Select MFG Type ]</em>
                                    </MenuItem>
                                    {mfgTypesLoading ? (
                                        <MenuItem disabled value="" sx={{ fontSize: 12.5, color: "#64748B" }}>
                                            <CircularProgress size={14} sx={{ mr: 1, color: "#EA580C" }} /> Loading active MFG types...
                                        </MenuItem>
                                    ) : activeMfgTypes.length === 0 ? (
                                        <MenuItem disabled value="" sx={{ fontSize: 12.5, color: "#EF4444" }}>
                                            No active MFG Types found
                                        </MenuItem>
                                    ) : (
                                        activeMfgTypes.map(m => (
                                            <MenuItem key={m.id} value={m.mfgTypeName} sx={{ fontSize: 13, fontWeight: 600 }}>
                                                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                                                    <span>{m.mfgTypeName}</span>
                                                    <Chip
                                                        label={m.mfgTypeCode}
                                                        size="small"
                                                        sx={{
                                                            fontSize: 9.5,
                                                            height: 18,
                                                            fontFamily: "monospace",
                                                            fontWeight: 700,
                                                            background: "#F1F5F9",
                                                            color: "#475569",
                                                            ml: 1
                                                        }}
                                                    />
                                                </Box>
                                            </MenuItem>
                                        ))
                                    )}
                                </Select>
                            </FormControl>
                            {activeMfgTypes.length === 0 && !mfgTypesLoading && (
                                <Typography sx={{ fontSize: 11, color: "#DC2626", mt: 0.6 }}>
                                    No active manufacturing types found.{" "}
                                    <span
                                        onClick={() => setMfgModalOpen(true)}
                                        style={{ color: "#EA580C", fontWeight: 700, textDecoration: "underline", cursor: "pointer" }}
                                    >
                                        Click here to create or activate one.
                                    </span>
                                </Typography>
                            )}
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3, gap: 1.5, background: "#fff", borderTop: "1px solid #E2E8F0" }}>
                    <Button onClick={() => setOrgDialog({ open: false, mode: "add", data: null })} variant="outlined" sx={{ textTransform: "none", borderRadius: "8px", borderColor: "#E2E8F0", color: "#64748B", fontWeight: 600 }}>Cancel</Button>
                    <Button onClick={handleSaveOrg} disabled={orgSaving || !orgForm.companyName || !orgForm.mfgType} variant="contained" sx={{ textTransform: "none", borderRadius: "8px", background: "linear-gradient(135deg,#1E40AF,#2563EB)", fontWeight: 700, px: 3 }}>{orgSaving ? "Saving…" : orgDialog.mode === "add" ? "Create Organisation" : "Save Changes"}</Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirm */}
            <Dialog open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} maxWidth="xs" fullWidth sx={{ zIndex: 1600 }} PaperProps={{ sx: { borderRadius: "14px", overflow: "hidden" } }}>
                <Box sx={{ background: "linear-gradient(135deg,#7F1D1D,#EF4444)", px: 3, py: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Typography sx={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>Delete Organisation</Typography>
                    <IconButton onClick={() => setDeleteConfirm(null)} sx={{ color: "rgba(255,255,255,0.7)" }}><CloseIcon /></IconButton>
                </Box>
                <DialogContent sx={{ p: 3 }}><Typography sx={{ fontSize: 13.5, color: "#1E293B", fontWeight: 500 }}>Are you sure you want to delete <strong>{deleteConfirm?.name}</strong>? This action cannot be undone.</Typography></DialogContent>
                <DialogActions sx={{ px: 3, pb: 3, gap: 1.5 }}>
                    <Button onClick={() => setDeleteConfirm(null)} variant="outlined" sx={{ textTransform: "none", borderRadius: "8px", borderColor: "#E2E8F0", color: "#64748B", fontWeight: 600 }}>Cancel</Button>
                    <Button onClick={() => handleDeleteOrg(deleteConfirm)} variant="contained" sx={{ textTransform: "none", borderRadius: "8px", background: "linear-gradient(135deg,#B91C1C,#EF4444)", fontWeight: 700, px: 3 }}>Yes, Delete</Button>
                </DialogActions>
            </Dialog>

            <OrgTypeDialog open={!!typeDialogOrg} org={typeDialogOrg} onClose={() => setTypeDialogOrg(null)} onSave={handleOrgTypeSaved} />

            <MfgTypeMasterModal
                open={mfgModalOpen}
                onClose={() => setMfgModalOpen(false)}
                onTypeUpdated={() => {
                    fetchActiveMfgTypes();
                    fetchOrgs();
                }}
            />
        </>
    );
}

// ─── QUICK CREATE DIALOG WRAPPER (Neumorphic Soft-UI) ────────────────────────
function QCDialog({ open, onClose, title, subtitle, color, icon, children, onSave, saving, saveLabel = "Create" }) {
    if (!open) return null;
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            sx={{ zIndex: 1350 }}
            BackdropProps={{
                sx: {
                    backdropFilter: "blur(8px)",
                    backgroundColor: "rgba(15, 23, 42, 0.42)",
                },
            }}
            PaperProps={{
                sx: {
                    borderRadius: "28px",
                    overflow: "hidden",
                    m: 2,
                    background: NEU_BG,
                    border: "1.5px solid rgba(255,255,255,0.85)",
                    boxShadow: "0 28px 90px rgba(15,23,42,0.28), inset 0 1px 0 rgba(255,255,255,0.92)",
                },
            }}
        >
            {/* Soft-UI Neumorphic Header */}
            <Box sx={{
                background: NEU_BG,
                px: 3,
                py: 2.25,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: "1px solid rgba(203, 213, 225, 0.65)",
            }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Box sx={{
                        width: 42, height: 42, borderRadius: "13px",
                        background: NEU_BG,
                        boxShadow: NEU_RAISED_SM,
                        border: "1px solid rgba(255,255,255,0.85)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color,
                        flexShrink: 0,
                    }}>
                        {icon}
                    </Box>
                    <Box>
                        <Typography sx={{ fontWeight: 900, fontSize: 16.5, lineHeight: 1.2, color: "#0F172A", letterSpacing: "-0.015em" }}>
                            {title}
                        </Typography>
                        {subtitle && (
                            <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: "#64748B", mt: 0.2 }}>
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                </Box>
                <IconButton
                    onClick={onClose}
                    sx={{
                        width: 34, height: 34, borderRadius: "11px",
                        background: NEU_BG, boxShadow: NEU_RAISED_SM,
                        border: "1px solid rgba(255,255,255,0.82)",
                        color: "#475569", transition: "all 0.16s",
                        "&:hover": { color: "#DC2626" },
                        "&:active": { boxShadow: NEU_INSET_SM },
                    }}
                >
                    <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
            </Box>

            <DialogContent sx={{ background: NEU_BG, px: 3, py: 2.5, overflowY: "auto" }}>
                <Box sx={{ pt: 0.25 }}>{children}</Box>
            </DialogContent>

            <DialogActions sx={{
                px: 3, py: 2, background: NEU_BG,
                borderTop: "1px solid rgba(203, 213, 225, 0.65)",
                gap: 1.5,
            }}>
                <Button
                    onClick={onClose}
                    sx={{
                        textTransform: "none", borderRadius: "9999px",
                        background: NEU_BG, boxShadow: NEU_RAISED_SM,
                        border: "1px solid rgba(255,255,255,0.82)",
                        color: "#475569", fontWeight: 700, fontSize: 13, px: 2.6, py: 0.85,
                        "&:hover": { background: NEU_SURFACE },
                        "&:active": { boxShadow: NEU_INSET_SM },
                    }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={onSave}
                    disabled={saving}
                    variant="contained"
                    sx={{
                        textTransform: "none", borderRadius: "9999px",
                        background: `linear-gradient(135deg, ${color}, ${color}DD)`,
                        boxShadow: `6px 6px 14px ${color}42, -3px -3px 8px rgba(255,255,255,0.55)`,
                        fontWeight: 800, fontSize: 13, px: 3.2, py: 0.85, color: "#FFFFFF",
                        "&:hover": { filter: "brightness(1.06)" },
                    }}
                >
                    {saving ? "Saving…" : saveLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

// ─── DATABANK BUTTON ──────────────────────────────────────────────────────────
// Scraped company lists (Google Maps / LinkedIn etc.) live in DataBank, separate
// from CRM Leads. This is a global top-bar shortcut to /databank so it's reachable
// from anywhere, not just from inside the Lead Scraping page.
export function DataBankButton() {
    const navigate = useNavigate();
    return (
        <Tooltip title="DataBank — scraped company lists">
            <Box
                onClick={() => navigate("/databank")}
                sx={{
                    display: "flex", alignItems: "center", gap: 0.8,
                    px: { xs: 1, md: 2 }, py: 1.1, borderRadius: "12px", cursor: "pointer",
                    minWidth: "fit-content",
                    background: "linear-gradient(135deg,#059669,#10b981)",
                    boxShadow: "0 3px 10px rgba(5,150,105,0.35)",
                    transition: "all 0.2s",
                    border: "1.5px solid rgba(255,255,255,0.25)",
                    "&:hover": {
                        background: "linear-gradient(135deg,#047857,#059669)",
                        boxShadow: "0 6px 20px rgba(5,150,105,0.5)",
                        transform: "translateY(-1px)",
                    },
                }}
            >
                <StorageIcon sx={{ fontSize: 16, color: "#fff" }} />
                <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: "#fff", letterSpacing: "0.02em", whiteSpace: "nowrap", display: { xs: "none", md: "block" } }}>
                    DataBank
                </Typography>
            </Box>
        </Tooltip>
    );
}

// ─── QUICK CREATE BUTTON ──────────────────────────────────────────────────────
export function QuickCreateButton() {
    const [anchorEl, setAnchorEl] = React.useState(null);
    const open = Boolean(anchorEl);
    const [activeForm, setActiveForm] = React.useState(null);
    const [saving, setSaving] = React.useState(false);
    const [snack, setSnack] = React.useState({ open: false, msg: "", type: "success" });
    const showSnack = (msg, type = "success") => setSnack({ open: true, msg, type });

    // Centralized JSON dropdowns (no backend lookup hook)
    const LEAD_SOURCES = getDropdownValues("LEAD_SOURCE");
    const LEAD_STATUSES = getDropdownValues("LEAD_STATUS");
    const EMAIL_OPT_OUTS = getDropdownValues("EMAIL_OPT_OUT");
    const countryOptions = getCountries();
    const INDUSTRIES = getDropdownValues("INDUSTRY");
    const EMPLOYEE_RANGES = getDropdownValues("NO_OF_EMPLOYEES");
    const COMPANY_TYPES = getDropdownValues("COMPANY_TYPE");
    const TASK_PRIORITIES = getDropdownValues("TASK_PRIORITY");
    const TASK_STATUSES = getDropdownValues("TASK_STATUS");

    const emptyContact = { first_name: "", last_name: "", email: "", phone: "", mobile_: "", hoke_phone: "", company_name: "", title: "", products: "", lead_source: "", contact_owner: "", email_opt_out: "", mailing_country: "", mailing_state: "", mailing_city: "", mailing_zip: "", mailing_street: "", description: "" };
    const [cForm, setCForm] = React.useState(emptyContact);
    const [productList, setProductList] = React.useState([]);

    const emptyCompany = { name: "", company_type: "", phone: "", email: "", website: "", industry: "", employees: "", city: "", state: "", country: "", description: "" };
    const [compForm, setCompForm] = React.useState(emptyCompany);

    const emptyTask = { subject: "", contact: "", company: "", task_owner: "", presales: "", priority: "", status: "", due_date: "", description: "", reminder: false, repeat: false };
    const [taskForm, setTaskForm] = React.useState(emptyTask);

    const emptyLead = { first_name: "", last_name: "", lead_name: "", phone: "", email: "", lead_source: "", status: "", industry: "", lead_owner: "", company: "", job_title: "" };
    const [leadForm, setLeadForm] = React.useState(emptyLead);
    const cslLead = (k, v) => setLeadForm(p => ({ ...p, [k]: v }));

    const openForm = (key) => {
        setAnchorEl(null); setActiveForm(key);
        if (key === "contact") { API.get("/Product").then(r => setProductList(r.data || [])).catch(() => { }); }
    };
    const closeForm = () => { setActiveForm(null); setSaving(false); };

    const cslContact = (k, v) => setCForm(p => ({ ...p, [k]: v }));
    const cslCompany = (k, v) => setCompForm(p => ({ ...p, [k]: v }));
    const cslTask = (k, v) => setTaskForm(p => ({ ...p, [k]: v }));

    const TF = (form, setFn, name, placeholder, type = "text") => (
        <TextField name={name} value={form[name] || ""} onChange={e => setFn(p => ({ ...p, [name]: e.target.value }))}
            fullWidth placeholder={placeholder} type={type}
            InputLabelProps={type === "date" || type === "datetime-local" ? { shrink: true } : undefined}
            sx={type === "date" || type === "datetime-local" ? TX_DATE : TX} />
    );

    const SEL = (form, cslFn, key, options, ph) => (
        <FormControl sx={FC_WRAP}>
            <Select value={form[key] || ""} onChange={e => cslFn(key, e.target.value)} displayEmpty sx={SEL_ROOT} MenuProps={MP}>
                <MenuItem value="">
                    <Typography sx={{ color: PLC, fontSize: FS }}>{ph}</Typography>
                </MenuItem>
                {options.map(o => <MenuItem key={o} value={o} sx={{ fontSize: FS }}>{o}</MenuItem>)}
            </Select>
        </FormControl>
    );

    const saveContact = async () => {
        if (!cForm.first_name) { showSnack("First name is required", "error"); return; }
        setSaving(true);
        try { await API.post("/Contact", cForm); showSnack("Contact created!"); closeForm(); setCForm(emptyContact); }
        catch { showSnack("Error creating contact", "error"); } finally { setSaving(false); }
    };

    const saveCompany = async () => {
        if (!compForm.name) { showSnack("Company name is required", "error"); return; }
        setSaving(true);
        try { await API.post("/Company", compForm); showSnack("Company created!"); closeForm(); setCompForm(emptyCompany); }
        catch { showSnack("Error creating company", "error"); } finally { setSaving(false); }
    };

    const saveTask = async () => {
        if (!taskForm.subject) { showSnack("Subject is required", "error"); return; }
        setSaving(true);
        try { await API.post("/Tasks", taskForm); showSnack("Task created!"); closeForm(); setTaskForm(emptyTask); }
        catch { showSnack("Error creating task", "error"); } finally { setSaving(false); }
    };

    const saveLead = async () => {
        if (!leadForm.first_name) { showSnack("First name is required", "error"); return; }
        if (!leadForm.phone && !leadForm.email) { showSnack("Phone or Email is required", "error"); return; }
        setSaving(true);
        try {
            const payload = { ...leadForm, lead_name: leadForm.lead_name || `${leadForm.first_name} ${leadForm.last_name}`.trim() };
            await API.post("/Leads", payload);
            showSnack("Lead created successfully!");
            closeForm();
            setLeadForm(emptyLead);
        }
        catch { showSnack("Error creating lead", "error"); } finally { setSaving(false); }
    };

    // Calls & Meetings removed from Quick Create — already accessible inside My Calendar / Schedule
    const QUICK_ITEMS = [
        { label: "Contacts", icon: <ContactsIcon sx={{ fontSize: 19, color: "#2563EB" }} />, key: "contact", color: "#2563EB", grad: "linear-gradient(135deg,#DBEAFE,#BFDBFE)", desc: "Create a new contact record" },
        { label: "Companies", icon: <BusinessIcon sx={{ fontSize: 19, color: "#7C3AED" }} />, key: "company", color: "#7C3AED", grad: "linear-gradient(135deg,#EDE9FE,#DDD6FE)", desc: "Add a new company" },
        { label: "Quick Leads", icon: <PersonAddAlt1Icon sx={{ fontSize: 19, color: "#EA580C" }} />, key: "lead", color: "#EA580C", grad: "linear-gradient(135deg,#FFEDD5,#FED7AA)", desc: "Capture a new lead quickly" },
        { label: "Tasks", icon: <TaskAltIcon sx={{ fontSize: 19, color: "#059669" }} />, key: "tasks", color: "#059669", grad: "linear-gradient(135deg,#D1FAE5,#A7F3D0)", desc: "Add a task to your list" },
    ];

    // Cascading JSON Geography (Contact + Company)
    const contactStates = React.useMemo(() => getStatesByCountry(cForm.mailing_country), [cForm.mailing_country]);
    const contactCities = React.useMemo(() => getCitiesByState(cForm.mailing_state), [cForm.mailing_state]);
    const companyStates = React.useMemo(() => getStatesByCountry(compForm.country), [compForm.country]);
    const companyCities = React.useMemo(() => getCitiesByState(compForm.state), [compForm.state]);

    return (
        <>
            <Box onClick={(e) => setAnchorEl(e.currentTarget)}
                sx={{ display: "flex", alignItems: "center", gap: 0.75, height: 36, px: 1.85, borderRadius: "9999px", cursor: "pointer", background: open ? "linear-gradient(135deg,#4338CA,#6D28D9)" : "linear-gradient(135deg,#4F46E5,#7C3AED)", boxShadow: open ? "0 6px 20px rgba(79,70,229,0.45)" : "0 3px 12px rgba(79,70,229,0.30)", transition: "all 0.2s", border: "1px solid rgba(255,255,255,0.22)", userSelect: "none", "&:hover": { background: "linear-gradient(135deg,#4338CA,#6D28D9)", boxShadow: "0 6px 20px rgba(79,70,229,0.42)", transform: "translateY(-1px)" } }}>
                <Box sx={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(255, 255, 255, 0.20)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <AddIcon sx={{ fontSize: 13, color: "#A7F3D0" }} />
                </Box>
                <Typography sx={{ fontSize: 12.5, fontWeight: 800, color: "#fff", letterSpacing: "0.02em" }}>New</Typography>
                <ExpandMoreIcon sx={{ fontSize: 16, color: "rgba(255,255,255,0.85)", transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.22s" }} />
            </Box>

            {/* Quick Create Menu (Soft-UI Neumorphic) */}
            <Menu anchorEl={anchorEl} open={open} onClose={() => setAnchorEl(null)} sx={{ zIndex: 1300 }}
                transformOrigin={{ horizontal: "right", vertical: "top" }} anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                PaperProps={{
                    sx: {
                        mt: 1.4, borderRadius: "24px", minWidth: 330,
                        background: NEU_BG,
                        border: "1.5px solid rgba(255,255,255,0.85)",
                        boxShadow: "0 24px 64px rgba(15,23,42,0.24), inset 0 1px 0 rgba(255,255,255,0.92)",
                        overflow: "hidden", p: 0, "& .MuiList-root": { p: 0 },
                    },
                }}>
                <Box sx={{ background: NEU_BG, px: 2.5, py: 2, display: "flex", alignItems: "center", gap: 1.5, borderBottom: "1px solid rgba(203,213,225,0.6)" }}>
                    <Box sx={{ width: 40, height: 40, borderRadius: "12px", background: NEU_BG, boxShadow: NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.85)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <BizCoreMark size={26} radius="8px" />
                    </Box>
                    <Box>
                        <Typography sx={{ fontSize: 15.5, fontWeight: 900, color: "#0F172A", lineHeight: 1.2 }}>Quick Create</Typography>
                        <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#64748B", mt: 0.2 }}>Create records cleanly in one click</Typography>
                    </Box>
                </Box>
                <Box sx={{ p: 1.5, background: NEU_BG, display: "flex", flexDirection: "column", gap: 1 }}>
                    {QUICK_ITEMS.map((item, i) => (
                        <MenuItem key={i} onClick={() => openForm(item.key)}
                            sx={{
                                gap: 1.5, py: 1.15, px: 1.4, borderRadius: "16px",
                                background: NEU_BG, boxShadow: NEU_RAISED_SM,
                                border: "1px solid rgba(255,255,255,0.82)",
                                transition: "all 0.16s",
                                "&:hover": { background: NEU_BG, transform: "translateX(2px)", borderColor: `${item.color}55` },
                                "&:active": { boxShadow: NEU_INSET },
                            }}>
                            <Box sx={{ width: 40, height: 40, borderRadius: "12px", background: item.grad, boxShadow: NEU_RAISED_SM, display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid rgba(255,255,255,0.85)", flexShrink: 0 }}>{item.icon}</Box>
                            <Box sx={{ flex: 1 }}>
                                <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: "#0F172A" }}>{item.label}</Typography>
                                <Typography sx={{ fontSize: 11, color: "#64748B", fontWeight: 500 }}>{item.desc}</Typography>
                            </Box>
                            <Box sx={{ width: 26, height: 26, borderRadius: "8px", background: NEU_SURFACE, boxShadow: NEU_INSET_SM, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: item.color, fontWeight: 800 }}>→</Box>
                        </MenuItem>
                    ))}
                </Box>
            </Menu>

            {/* Contact Form (Neumorphic + Cascading Country/State/City & Lead Source Dropdowns) */}
            <QCDialog open={activeForm === "contact"} onClose={closeForm} title="Add New Contact" subtitle="Create a new contact record" color="#2563EB" icon={<ContactsIcon sx={{ fontSize: 18 }} />} onSave={saveContact} saving={saving} saveLabel="Create Contact">
                <SL c="#2563EB">Personal Info</SL>
                <Box sx={ROW}><Box sx={COL}><FF label="First Name" req>{TF(cForm, setCForm, "first_name", "First Name")}</FF></Box><Box sx={COL}><FF label="Last Name">{TF(cForm, setCForm, "last_name", "Last Name")}</FF></Box></Box>
                <Box sx={ROW}><Box sx={COL}><FF label="Email">{TF(cForm, setCForm, "email", "Email")}</FF></Box><Box sx={COL}><FF label="Phone">{TF(cForm, setCForm, "phone", "Phone")}</FF></Box></Box>
                <Box sx={ROW}><Box sx={COL}><FF label="Mobile">{TF(cForm, setCForm, "mobile_", "Mobile")}</FF></Box><Box sx={COL}><FF label="Home Phone">{TF(cForm, setCForm, "hoke_phone", "Home Phone")}</FF></Box></Box>

                <SL c="#2563EB">Company Info</SL>
                <Box sx={ROW}><Box sx={COL}><FF label="Company Name">{TF(cForm, setCForm, "company_name", "Company Name")}</FF></Box><Box sx={COL}><FF label="Title">{TF(cForm, setCForm, "title", "Title / Designation")}</FF></Box></Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Products">
                        <FormControl sx={FC_WRAP}>
                            <Select value={cForm.products || ""} onChange={e => cslContact("products", e.target.value)} displayEmpty sx={SEL_ROOT} MenuProps={MP}>
                                <MenuItem value=""><Typography sx={{ color: PLC, fontSize: FS }}>Select product</Typography></MenuItem>
                                {productList.map(p => <MenuItem key={p.id} value={p.product_name} sx={{ fontSize: FS }}>{p.product_name}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </FF></Box>
                    <Box sx={COL}><FF label="Lead Source">{SEL(cForm, cslContact, "lead_source", LEAD_SOURCES, "Select lead source")}</FF></Box>
                </Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Contact Owner">{TF(cForm, setCForm, "contact_owner", "Contact Owner")}</FF></Box>
                    <Box sx={COL}><FF label="Email Opt Out">{SEL(cForm, cslContact, "email_opt_out", EMAIL_OPT_OUTS, "Select option")}</FF></Box>
                </Box>

                <SL c="#2563EB">Address & Location</SL>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Country">
                        <NeuCombo
                            value={cForm.mailing_country}
                            onChange={val => setCForm(p => ({ ...p, mailing_country: val, mailing_state: "", mailing_city: "" }))}
                            options={countryOptions}
                            freeSolo={false}
                            placeholder="Select country"
                        />
                    </FF></Box>
                    <Box sx={COL}><FF label="State">
                        <NeuCombo
                            value={cForm.mailing_state}
                            onChange={val => setCForm(p => ({ ...p, mailing_state: val, mailing_city: "" }))}
                            options={contactStates}
                            placeholder={cForm.mailing_country ? "Select or type state" : "Select state"}
                        />
                    </FF></Box>
                </Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="City">
                        <NeuCombo
                            value={cForm.mailing_city}
                            onChange={val => cslContact("mailing_city", val)}
                            options={contactCities}
                            placeholder="Select or type city"
                        />
                    </FF></Box>
                    <Box sx={COL}><FF label="ZIP">{TF(cForm, setCForm, "mailing_zip", "ZIP / Postal Code")}</FF></Box>
                </Box>
                <Box sx={{ ...ROW, mb: 0 }}><Box sx={{ width: "100%" }}><FF label="Street">{TF(cForm, setCForm, "mailing_street", "Street Address")}</FF></Box></Box>
            </QCDialog>

            {/* Quick Lead Form (Neumorphic + Lead Source, Status & Industry Dropdowns) */}
            <QCDialog open={activeForm === "lead"} onClose={closeForm} title="Add Quick Lead" subtitle="Capture a new lead quickly" color="#EA580C" icon={<PersonAddAlt1Icon sx={{ fontSize: 18 }} />} onSave={saveLead} saving={saving} saveLabel="Create Lead">
                <SL c="#EA580C">Lead Info</SL>
                <Box sx={ROW}><Box sx={COL}><FF label="First Name" req>{TF(leadForm, setLeadForm, "first_name", "First Name")}</FF></Box><Box sx={COL}><FF label="Last Name">{TF(leadForm, setLeadForm, "last_name", "Last Name")}</FF></Box></Box>
                <Box sx={ROW}><Box sx={COL}><FF label="Phone">{TF(leadForm, setLeadForm, "phone", "Phone Number")}</FF></Box><Box sx={COL}><FF label="Email">{TF(leadForm, setLeadForm, "email", "Email Address")}</FF></Box></Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Lead Source">{SEL(leadForm, cslLead, "lead_source", LEAD_SOURCES, "Select lead source")}</FF></Box>
                    <Box sx={COL}><FF label="Lead Status">{SEL(leadForm, cslLead, "status", LEAD_STATUSES, "Select status")}</FF></Box>
                </Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Industry">{SEL(leadForm, cslLead, "industry", INDUSTRIES, "Select industry")}</FF></Box>
                    <Box sx={COL}><FF label="Lead Owner">{TF(leadForm, setLeadForm, "lead_owner", "Assigned to")}</FF></Box>
                </Box>
                <Box sx={{ ...ROW, mb: 0 }}><Box sx={COL}><FF label="Company">{TF(leadForm, setLeadForm, "company", "Company Name")}</FF></Box><Box sx={COL}><FF label="Job Title">{TF(leadForm, setLeadForm, "job_title", "Job Title")}</FF></Box></Box>
            </QCDialog>

            {/* Company Form (Neumorphic + Industry, Type, Employees & Cascading Location Dropdowns) */}
            <QCDialog open={activeForm === "company"} onClose={closeForm} title="Add New Company" subtitle="Create a new company record" color="#7C3AED" icon={<BusinessIcon sx={{ fontSize: 18 }} />} onSave={saveCompany} saving={saving} saveLabel="Create Company">
                <SL c="#7C3AED">Company Details</SL>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Company Name" req>{TF(compForm, setCompForm, "name", "Company Name")}</FF></Box>
                    <Box sx={COL}><FF label="Company Type">{SEL(compForm, cslCompany, "company_type", COMPANY_TYPES, "Select company type")}</FF></Box>
                </Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Industry">{SEL(compForm, cslCompany, "industry", INDUSTRIES, "Select industry")}</FF></Box>
                    <Box sx={COL}><FF label="Employees">{SEL(compForm, cslCompany, "employees", EMPLOYEE_RANGES, "Select team size")}</FF></Box>
                </Box>
                <Box sx={ROW}><Box sx={COL}><FF label="Phone">{TF(compForm, setCompForm, "phone", "Phone")}</FF></Box><Box sx={COL}><FF label="Email">{TF(compForm, setCompForm, "email", "Email")}</FF></Box></Box>
                <Box sx={ROW}><Box sx={{ width: "100%" }}><FF label="Website">{TF(compForm, setCompForm, "website", "https://company.com")}</FF></Box></Box>

                <SL c="#7C3AED">Location</SL>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Country">
                        <NeuCombo
                            value={compForm.country}
                            onChange={val => setCompForm(p => ({ ...p, country: val, state: "", city: "" }))}
                            options={countryOptions}
                            freeSolo={false}
                            placeholder="Select country"
                        />
                    </FF></Box>
                    <Box sx={COL}><FF label="State">
                        <NeuCombo
                            value={compForm.state}
                            onChange={val => setCompForm(p => ({ ...p, state: val, city: "" }))}
                            options={companyStates}
                            placeholder="Select or type state"
                        />
                    </FF></Box>
                </Box>
                <Box sx={{ ...ROW, mb: 0 }}>
                    <Box sx={COL}><FF label="City">
                        <NeuCombo
                            value={compForm.city}
                            onChange={val => cslCompany("city", val)}
                            options={companyCities}
                            placeholder="Select or type city"
                        />
                    </FF></Box>
                    <Box sx={COL}><FF label="Description"><TextField name="description" value={compForm.description || ""} onChange={e => setCompForm(p => ({ ...p, description: e.target.value }))} fullWidth multiline rows={2} placeholder="Brief description…" sx={TX_MULTI} /></FF></Box>
                </Box>
            </QCDialog>

            {/* Task Form (Neumorphic + Priority/Status Dropdowns) */}
            <QCDialog open={activeForm === "tasks"} onClose={closeForm} title="Create New Task" subtitle="Fill in the task information" color="#059669" icon={<TaskAltIcon sx={{ fontSize: 18 }} />} onSave={saveTask} saving={saving} saveLabel="Create Task">
                <SL c="#059669">Task Details</SL>
                <Box sx={ROW}><Box sx={{ width: "100%" }}><FF label="Subject" req>{TF(taskForm, setTaskForm, "subject", "Task subject")}</FF></Box></Box>
                <Box sx={ROW}><Box sx={COL}><FF label="Contact">{TF(taskForm, setTaskForm, "contact", "Contact name")}</FF></Box><Box sx={COL}><FF label="Company">{TF(taskForm, setTaskForm, "company", "Company name")}</FF></Box></Box>
                <Box sx={ROW}><Box sx={COL}><FF label="Task Owner">{TF(taskForm, setTaskForm, "task_owner", "Owner")}</FF></Box><Box sx={COL}><FF label="Presales">{TF(taskForm, setTaskForm, "presales", "Presales")}</FF></Box></Box>
                <Box sx={ROW}>
                    <Box sx={COL}><FF label="Priority">{SEL(taskForm, cslTask, "priority", TASK_PRIORITIES, "Select priority")}</FF></Box>
                    <Box sx={COL}><FF label="Status">{SEL(taskForm, cslTask, "status", TASK_STATUSES, "Select status")}</FF></Box>
                </Box>
                <Box sx={ROW}><Box sx={{ width: "100%" }}><FF label="Due Date">{TF(taskForm, setTaskForm, "due_date", "", "date")}</FF></Box></Box>
                <Box sx={{ ...ROW, mb: 2 }}><Box sx={{ width: "100%" }}><FF label="Description"><TextField name="description" value={taskForm.description || ""} onChange={e => setTaskForm(p => ({ ...p, description: e.target.value }))} fullWidth multiline rows={3} placeholder="Task description…" sx={TX_MULTI} /></FF></Box></Box>
                <SL c="#059669">Options</SL>
                <Box sx={{ ...ROW, mb: 0 }}>
                    <Box sx={COL}><Box onClick={() => setTaskForm(p => ({ ...p, reminder: !p.reminder }))} sx={{ p: 1.4, cursor: "pointer", borderRadius: "14px", background: taskForm.reminder ? "#E6F4EC" : NEU_BG, boxShadow: taskForm.reminder ? NEU_INSET : NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.75)", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.16s" }}><Typography sx={{ fontSize: 13, fontWeight: 700, color: taskForm.reminder ? "#047857" : "#475569" }}>Reminder</Typography><Switch checked={!!taskForm.reminder} onChange={() => setTaskForm(p => ({ ...p, reminder: !p.reminder }))} onClick={e => e.stopPropagation()} size="small" /></Box></Box>
                    <Box sx={COL}><Box onClick={() => setTaskForm(p => ({ ...p, repeat: !p.repeat }))} sx={{ p: 1.4, cursor: "pointer", borderRadius: "14px", background: taskForm.repeat ? "#E6F4EC" : NEU_BG, boxShadow: taskForm.repeat ? NEU_INSET : NEU_RAISED_SM, border: "1px solid rgba(255,255,255,0.75)", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.16s" }}><Typography sx={{ fontSize: 13, fontWeight: 700, color: taskForm.repeat ? "#047857" : "#475569" }}>Repeat</Typography><Switch checked={!!taskForm.repeat} onChange={() => setTaskForm(p => ({ ...p, repeat: !p.repeat }))} onClick={e => e.stopPropagation()} size="small" /></Box></Box>
                </Box>
            </QCDialog>

            <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(p => ({ ...p, open: false }))} anchorOrigin={{ vertical: "top", horizontal: "right" }}>
                <Alert severity={snack.type} variant="filled" onClose={() => setSnack(p => ({ ...p, open: false }))} sx={{ borderRadius: "10px", fontWeight: 600 }}>{snack.msg}</Alert>
            </Snackbar>
        </>
    );
}