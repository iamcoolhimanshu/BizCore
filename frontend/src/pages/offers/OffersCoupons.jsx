import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Box, Typography, Paper, Button, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Dialog,
  DialogContent, DialogActions, TextField,
  MenuItem, Select, FormControl, InputLabel, Grid,
  IconButton, Snackbar, Alert, CircularProgress,
  InputAdornment, Divider, LinearProgress, Tooltip,
  Tabs, Tab, Chip, Radio, RadioGroup, FormControlLabel,
  FormLabel, Autocomplete, Checkbox
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import RedeemIcon from "@mui/icons-material/Redeem";
import PercentIcon from "@mui/icons-material/Percent";
import SendIcon from "@mui/icons-material/Send";
import PeopleIcon from "@mui/icons-material/People";
import CampaignIcon from "@mui/icons-material/Campaign";
import QrCodeIcon from "@mui/icons-material/QrCode";
import VerifiedIcon from "@mui/icons-material/Verified";
import BarChartIcon from "@mui/icons-material/BarChart";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import StorefrontIcon from "@mui/icons-material/Storefront";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ImageIcon from "@mui/icons-material/Image";
import HistoryIcon from "@mui/icons-material/History";
import API from "../../api/api";
import AuditWhoModal, { AuditWhoButton } from "../inventory/AuditWhoModal";
import { TwoCol, FField, SectionHead } from "../deals/DealsConstants";

/* ─── Design Tokens ──────────────────────────────────────── */
const G = {
  headerBg:  "linear-gradient(135deg, #0f1f5c 0%, #1a3a8f 50%, #2563eb 100%)",
  accent:    "#2563eb",
  surface:   "#ffffff",
  bg:        "#f0f4ff",
  border:    "#e2e8f0",
  text:      "#0f172a",
  muted:     "#64748b",
  radius:    "14px",
  radiusSm:  "8px",
  green:     "#059669",
  orange:    "#d97706",
  red:       "#dc2626",
  purple:    "#7c3aed",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: G.radiusSm, fontSize: 13, fontFamily: "'DM Sans', sans-serif", background: "#F8FAFF",
    "& fieldset": { borderColor: G.border },
    "&:hover fieldset": { borderColor: "#94a3b8" },
    "&.Mui-focused fieldset": { borderColor: G.accent, borderWidth: 1.5 },
  },
  "& .MuiInputLabel-root": { fontSize: 13, color: G.muted, fontFamily: "'DM Sans', sans-serif" },
  "& .MuiInputLabel-root.Mui-focused": { color: G.accent },
};

const radioGroupSx = {
  "& .MuiFormLabel-root": { fontSize: 12, color: G.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", mb: 0.5, fontFamily: "'DM Sans', sans-serif" },
  "& .MuiFormLabel-root.Mui-focused": { color: G.accent },
  "& .MuiRadio-root": { color: G.border, padding: "6px 8px", "&.Mui-checked": { color: G.accent } },
  "& .MuiFormControlLabel-label": { fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", color: G.text },
};

const KPI_CARDS = [
  { key: "active",    label: "Active Offers",  icon: LocalOfferIcon,        bg: "linear-gradient(135deg,#065f46,#059669)" },
  { key: "issued",    label: "Total Issued",   icon: ConfirmationNumberIcon, bg: "linear-gradient(135deg,#1e3a8a,#2563eb)" },
  { key: "redeemed",  label: "Total Redeemed", icon: RedeemIcon,            bg: "linear-gradient(135deg,#92400e,#d97706)" },
  { key: "rate",      label: "Redemption Rate",icon: PercentIcon,           bg: "linear-gradient(135deg,#4c1d95,#7c3aed)" },
  { key: "scheduled", label: "Scheduled",      icon: CheckCircleIcon,       bg: "linear-gradient(135deg,#0c4a6e,#0284c7)" },
];

const STATUS_COLORS = {
  Active:    { bg: "#d1fae5", color: "#065f46", border: "#a7f3d0" },
  Scheduled: { bg: "#fef3c7", color: "#92400e", border: "#fde68a" },
  Expired:   { bg: "#f1f5f9", color: "#475569", border: "#e2e8f0" },
  Paused:    { bg: "#fee2e2", color: "#991b1b", border: "#fecaca" },
};

const CHANNEL_COLORS = {
  POS:      { bg: "#f5f3ff", color: "#6d28d9", border: "#ddd6fe" },
  Web:      { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
  App:      { bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0" },
  WhatsApp: { bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0" },
  SMS:      { bg: "#fef3c7", color: "#92400e", border: "#fde68a" },
  Email:    { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
};

const OFFER_TYPES    = ["Flat Discount", "Percentage Discount", "Free Shipping", "Points Bonus", "BOGO", "Free Item", "Cashback"];
const OFFER_STATUSES = ["Active", "Scheduled", "Paused", "Expired"];
const CHANNELS       = ["POS", "Web", "App", "WhatsApp", "SMS", "Email"];
const SEGMENTS       = ["All Customers", "New Customers", "Returning Customers", "VIP Customers", "Inactive Customers", "Birthday Customers", "High Spend Customers", "Gold Tier", "Platinum Tier", "Silver Tier", "Bronze Tier"];
const APPLICABILITY  = ["Order Value", "Order Line", "Specific Products"];
const DISPLAY_IMG    = ["Yes", "No", "Auto"];
const COUPON_TYPES   = ["Random", "Manual"];

/* ── Discount Rule: Qualifying Criteria + Applicable On (new) ── */
const QUALIFYING_CRITERIA = ["Territory", "Routes", "Item", "Item Category", "Date Range", "Customer", "Customer Group", "Outlet Type"];
const APPLICABLE_ON       = ["Line Total", "Order Total"];

/* ─── Helpers ─────────────────────────────────────────────── */

/**
 * PRD §9 NFR — CSPRNG code generation.
 * Fetches a cryptographically secure code from the server.
 * Falls back to a crypto.getRandomValues() client-side code only if
 * the network call fails (e.g. during offline dev).
 */
async function fetchSecureCode(length = 10) {
  try {
    const { data } = await API.post("/OfferCoupon/generate-code", { length });
    return data?.code || clientFallbackCode(length);
  } catch {
    return clientFallbackCode(length);
  }
}

function clientFallbackCode(length = 10) {
  // Uses Web Crypto API — CSPRNG in the browser
  const chars   = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const bytes   = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, b => chars[b % chars.length]).join("");
}

const EMPTY_FORM = {
  offer_name: "", offer_type: "Flat Discount", coupon_type: "Random", coupon_code: "",
  discount_value: "", channels: [], status: "Active", valid_from: "", valid_to: "",
  eligibility: "", stackable: "No", issued_count: 0, redeemed_count: 0,
  min_spend: "", max_uses: "", segment_target: "All Customers",
  applicability: "Order Value",
  display_product_images: "Auto",
  specific_products: [],
  qualifying_criteria: "Territory",
  qualifying_value: "",
  applicable_on: "Order Total",
};

/* ─── Sub-components ─────────────────────────────────────── */
const StatusChip = ({ label }) => {
  const cfg = STATUS_COLORS[label] || { bg: "#f1f5f9", color: "#475569", border: "#e2e8f0" };
  return <Box component="span" sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700, letterSpacing: "0.03em", background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`, display: "inline-block", fontFamily: "'DM Sans', sans-serif" }}>{label}</Box>;
};

const ChannelBadge = ({ channel }) => {
  const cfg = CHANNEL_COLORS[channel] || { bg: "#f1f5f9", color: "#475569", border: "#e2e8f0" };
  return <Box component="span" sx={{ px: 1, py: 0.25, borderRadius: "5px", fontSize: 10, fontWeight: 700, background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`, display: "inline-block", fontFamily: "'DM Sans', sans-serif", mr: 0.4, mb: 0.4 }}>{channel}</Box>;
};

const CouponCode = ({ code, copyable }) => {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}>
      <Box component="span" sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontFamily: "monospace", fontSize: 12, fontWeight: 700, background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe", letterSpacing: "0.05em" }}>{code}</Box>
      {copyable && (
        <IconButton size="small" onClick={copy} sx={{ p: 0.3, color: copied ? G.green : G.muted }}>
          {copied ? <CheckIcon sx={{ fontSize: 14 }} /> : <ContentCopyIcon sx={{ fontSize: 14 }} />}
        </IconButton>
      )}
    </Box>
  );
};

const InfoNote = ({ children, color = G.accent, bg = "#eff6ff", border = "#bfdbfe" }) => (
  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, p: 1.5, borderRadius: G.radiusSm, background: bg, border: `1px solid ${border}`, mt: 0.5 }}>
    <InfoOutlinedIcon sx={{ fontSize: 15, color, mt: "2px", flexShrink: 0 }} />
    <Typography fontSize={12} color={color} fontWeight={500} sx={{ fontFamily: "'DM Sans', sans-serif", lineHeight: 1.5 }}>{children}</Typography>
  </Box>
);

/* ─── Channel Multi-Select ───────────────────────────────── */
function ChannelPicker({ value = [], onChange }) {
  const toggle = (ch) => {
    const next = value.includes(ch) ? value.filter(c => c !== ch) : [...value, ch];
    onChange(next);
  };
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8 }}>
      {CHANNELS.map(ch => (
        <Box key={ch} onClick={() => toggle(ch)}
          sx={{
            px: 1.8, py: 0.6, borderRadius: "8px", cursor: "pointer", fontSize: 12, fontWeight: 600,
            background: value.includes(ch) ? G.accent : "#f8fafc",
            color: value.includes(ch) ? "#fff" : G.muted,
            border: `1.5px solid ${value.includes(ch) ? G.accent : G.border}`,
            transition: "all 0.15s", display: "flex", alignItems: "center", gap: 0.5,
            fontFamily: "'DM Sans', sans-serif",
          }}>
          {value.includes(ch) && <CheckIcon sx={{ fontSize: 13 }} />}{ch}
        </Box>
      ))}
    </Box>
  );
}

/* ─── POS Validation Dialog ──────────────────────────────── */
function POSValidateDialog({ open, onClose, offers }) {
  const [code, setCode]     = useState("");
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);

  const validate = async () => {
    if (!code.trim()) return;
    setChecking(true);
    setResult(null);
    try {
      const { data } = await API.post("/OfferCoupon/validate", { coupon_code: code });
      setResult({ success: true, ...data });
    } catch (err) {
      const msg = err?.response?.data?.message || "Invalid or expired coupon code.";
      setResult({ success: false, message: msg });
    } finally { setChecking(false); }
  };

  const redeem = async () => {
    if (!result?.id) return;
    setChecking(true);
    try {
      await API.post(`/OfferCoupon/${result.id}/redeem`);
      setResult(prev => ({ ...prev, redeemed: true, message: "Coupon redeemed successfully! Discount applied." }));
    } catch {
      setResult(prev => ({ ...prev, message: "Redemption failed. Please try again." }));
    } finally { setChecking(false); }
  };

  const reset = () => { setCode(""); setResult(null); };

  return (
    <Dialog open={open} onClose={() => { reset(); onClose(); }} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: G.radius, overflow: "hidden" } }}>
      <Box sx={{ background: G.headerBg, px: 3, py: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box sx={{ width: 38, height: 38, borderRadius: "10px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <StorefrontIcon sx={{ color: "#fff", fontSize: 22 }} />
          </Box>
          <Box>
            <Typography fontWeight={800} fontSize={16} color="#fff">POS Coupon Validation</Typography>
            <Typography fontSize={11.5} color="rgba(255,255,255,0.7)">Scan or enter coupon to validate & apply discount</Typography>
          </Box>
        </Box>
        <IconButton onClick={() => { reset(); onClose(); }} sx={{ color: "rgba(255,255,255,0.8)" }}><CloseIcon /></IconButton>
      </Box>

      <DialogContent sx={{ pt: 3, pb: 2 }}>
        <Box sx={{ display: "flex", gap: 1.5, mb: 3 }}>
          <TextField
            fullWidth size="small" label="Enter Coupon Code" value={code}
            onChange={e => { setCode(e.target.value.toUpperCase().trim()); setResult(null); }}
            onKeyDown={e => e.key === "Enter" && validate()}
            sx={{ ...inputSx, "& input": { fontFamily: "monospace", fontSize: 15, fontWeight: 700, letterSpacing: "0.1em" } }}
            InputProps={{ endAdornment: code && <InputAdornment position="end"><QrCodeIcon sx={{ color: G.muted, fontSize: 20 }} /></InputAdornment> }}
          />
          <Button variant="contained" onClick={validate} disabled={checking || !code.trim()}
            sx={{ borderRadius: G.radiusSm, textTransform: "none", fontWeight: 700, background: G.accent, px: 3, minWidth: 100, whiteSpace: "nowrap" }}>
            {checking ? <CircularProgress size={18} sx={{ color: "#fff" }} /> : "Validate"}
          </Button>
        </Box>

        {result && (
          <Box sx={{ borderRadius: G.radius, border: `1.5px solid ${result.success ? "#a7f3d0" : "#fecaca"}`, background: result.success ? "#f0fdf4" : "#fef2f2", p: 2.5, mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: result.success ? 2 : 0 }}>
              <Box sx={{ width: 40, height: 40, borderRadius: "10px", background: result.success ? "#d1fae5" : "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {result.success
                  ? <VerifiedIcon sx={{ color: G.green, fontSize: 24 }} />
                  : <WarningAmberIcon sx={{ color: G.red, fontSize: 24 }} />}
              </Box>
              <Box>
                <Typography fontWeight={700} fontSize={14} color={result.success ? G.green : G.red}>
                  {result.success ? "✓ Valid Coupon" : "✗ Invalid Coupon"}
                </Typography>
                <Typography fontSize={12.5} color={G.muted}>{result.message || (result.success ? "Coupon is active and ready to use" : "")}</Typography>
              </Box>
            </Box>

            {result.success && !result.redeemed && (
              <>
                <Divider sx={{ my: 2, borderColor: "#a7f3d0" }} />
                <Grid container spacing={2}>
                  {[
                    { label: "Offer Name",    val: result.offer_name },
                    { label: "Discount",      val: result.discount_value },
                    { label: "Type",          val: result.offer_type },
                    { label: "Valid Until",   val: result.valid_to },
                    { label: "Applicability", val: result.applicability },
                    { label: "Stackable",     val: result.stackable },
                  ].map(item => item.val && (
                    <Grid item xs={6} key={item.label}>
                      <Typography fontSize={11} color={G.muted} fontWeight={600} textTransform="uppercase" letterSpacing="0.04em">{item.label}</Typography>
                      <Typography fontSize={13} fontWeight={700} color={G.text}>{item.val}</Typography>
                    </Grid>
                  ))}
                </Grid>
                <Button
                  fullWidth variant="contained" onClick={redeem} disabled={checking}
                  startIcon={checking ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : <RedeemIcon />}
                  sx={{ mt: 2.5, borderRadius: G.radiusSm, textTransform: "none", fontWeight: 700, fontSize: 14, background: G.green, "&:hover": { background: "#047857" }, py: 1.2 }}>
                  Apply Discount & Record Redemption
                </Button>
              </>
            )}

            {result.redeemed && (
              <Box sx={{ mt: 2, p: 2, borderRadius: G.radiusSm, background: "#d1fae5", textAlign: "center" }}>
                <VerifiedIcon sx={{ color: G.green, fontSize: 32, mb: 0.5 }} />
                <Typography fontWeight={700} fontSize={15} color={G.green}>Discount Applied!</Typography>
                <Typography fontSize={12.5} color={G.muted}>{result.message}</Typography>
                <Button size="small" onClick={reset} sx={{ mt: 1.5, textTransform: "none", fontWeight: 600, color: G.muted }}>Validate Another</Button>
              </Box>
            )}
          </Box>
        )}

        <Typography fontSize={12} color={G.muted} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <AutorenewIcon sx={{ fontSize: 14 }} /> Redemption is automatically recorded and analytics updated in real-time.
        </Typography>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Campaign Flow Dialog ───────────────────────────────── */
function CampaignFlowDialog({ open, onClose, offer }) {
  const [step, setStep]     = useState(0);
  const [form, setForm]     = useState({
    segment: "All Customers", channels: [], message: "",
    sendNow: true, scheduledAt: "",
  });
  const [contacts, setContacts]   = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [sending, setSending]     = useState(false);
  const [done, setDone]           = useState(false);
  const [snack, setSnack]         = useState({ open: false, msg: "", severity: "success" });

  useEffect(() => {
    if (!open) { setStep(0); setDone(false); setForm({ segment: "All Customers", channels: [], message: "", sendNow: true, scheduledAt: "" }); }
  }, [open]);

  const loadContacts = useCallback(() => {
    setLoadingContacts(true);
    API.get("/Contact")
      .then(({ data }) => setContacts(data || []))
      .catch(() => {})
      .finally(() => setLoadingContacts(false));
  }, []);

  useEffect(() => { if (open && step === 1) loadContacts(); }, [open, step]);

  const defaultMsg = offer
    ? `🎁 Hi [Name]! You have an exclusive offer: ${offer.offer_name}. Use code ${offer.coupon_code} to get ${offer.discount_value} discount. Valid till ${offer.valid_to || "limited time"}. Shop now! 🛍️`
    : "";

  useEffect(() => {
    if (offer && !form.message) setForm(p => ({ ...p, message: defaultMsg }));
  }, [offer]);

  const sendCampaign = async () => {
    if (!form.channels.length) { setSnack({ open: true, msg: "Select at least one channel.", severity: "error" }); return; }
    setSending(true);
    try {
      await API.post("/Campaign", {
        campaign_name:    `${offer?.offer_name} - ${form.segment}`,
        type:             "Promotional",
        status:           form.sendNow ? "Active" : "Scheduled",
        channel:          form.channels.join(","),
        segment_definition: form.segment,
        offer_linked:     offer?.id?.toString() || "",
        start_date:       form.sendNow ? new Date().toISOString().split("T")[0] : form.scheduledAt,
        campaign_goal:    "Retention",
        numbers_sent:     contacts.length.toString(),
      });
      if (offer?.id) {
        await API.put(`/OfferCoupon/${offer.id}`, { issued_count: (offer.issued_count || 0) + contacts.length });
      }
      setDone(true);
    } catch {
      setSnack({ open: true, msg: "Failed to send campaign.", severity: "error" });
    } finally { setSending(false); }
  };

  const stepContent = [
    /* Step 0: Offer summary */
    <Box key={0}>
      <Typography fontWeight={700} fontSize={14} color={G.text} mb={2}>Offer Details</Typography>
      {offer && (
        <Box sx={{ borderRadius: G.radius, border: `1px solid ${G.border}`, p: 2.5, bgcolor: "#f8faff" }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
            <Box>
              <Typography fontWeight={800} fontSize={16} color={G.text}>{offer.offer_name}</Typography>
              <Typography fontSize={13} color={G.muted}>{offer.offer_type}</Typography>
            </Box>
            <StatusChip label={offer.status} />
          </Box>
          <Grid container spacing={2}>
            {[
              { label: "Discount",      val: offer.discount_value },
              { label: "Coupon",        val: <CouponCode code={offer.coupon_code} copyable /> },
              { label: "Valid From",    val: offer.valid_from },
              { label: "Valid To",      val: offer.valid_to },
              { label: "Applicability", val: offer.applicability || "Order Value" },
              { label: "Stackable",     val: offer.stackable },
            ].map(item => (
              <Grid item xs={6} key={item.label}>
                <Typography fontSize={10} color={G.muted} fontWeight={700} textTransform="uppercase" letterSpacing="0.04em" mb={0.3}>{item.label}</Typography>
                <Typography fontSize={13} fontWeight={600} color={G.text}>{item.val || "—"}</Typography>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
      <Button fullWidth variant="contained" onClick={() => setStep(1)} endIcon={<ArrowForwardIcon />}
        sx={{ mt: 3, borderRadius: G.radiusSm, textTransform: "none", fontWeight: 700, background: G.accent }}>
        Next: Assign Customers
      </Button>
    </Box>,

    /* Step 1: Assign Customers */
    <Box key={1}>
      <Typography fontWeight={700} fontSize={14} color={G.text} mb={1.5}>Assign Customers</Typography>
      <FormControl fullWidth size="small" sx={{ ...inputSx, mb: 2 }}>
        <InputLabel>Customer Segment</InputLabel>
        <Select value={form.segment} label="Customer Segment" onChange={e => setForm(p => ({ ...p, segment: e.target.value }))}>
          {SEGMENTS.map(s => <MenuItem key={s} value={s} sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>{s}</MenuItem>)}
        </Select>
      </FormControl>

      {loadingContacts
        ? <Box sx={{ textAlign: "center", py: 3 }}><CircularProgress size={24} sx={{ color: G.accent }} /></Box>
        : (
          <Paper elevation={0} sx={{ borderRadius: G.radius, border: `1px solid ${G.border}`, p: 2, mb: 2, bgcolor: "#f8faff" }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography fontSize={13} fontWeight={700} color={G.text}>{contacts.length} customers in "{form.segment}"</Typography>
              <Box sx={{ px: 1.5, py: 0.4, borderRadius: "6px", bgcolor: "#dbeafe", color: G.accent, fontSize: 12, fontWeight: 700 }}>{contacts.length} will receive coupon</Box>
            </Box>
            {contacts.length > 0 && (
              <Box sx={{ mt: 1.5, display: "flex", flexWrap: "wrap", gap: 0.7 }}>
                {contacts.slice(0, 8).map(c => (
                  <Box key={c.id} sx={{ px: 1.2, py: 0.3, borderRadius: "6px", bgcolor: "#fff", border: `1px solid ${G.border}`, fontSize: 11, fontWeight: 600, color: G.text, fontFamily: "'DM Sans', sans-serif" }}>
                    {`${c.first_name || ""} ${c.last_name || ""}`.trim() || c.email}
                  </Box>
                ))}
                {contacts.length > 8 && <Box sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, color: G.muted }}>+{contacts.length - 8} more</Box>}
              </Box>
            )}
          </Paper>
        )
      }

      <Box sx={{ display: "flex", gap: 1 }}>
        <Button variant="outlined" onClick={() => setStep(0)} sx={{ borderRadius: G.radiusSm, textTransform: "none", fontWeight: 600, flex: 1, color: G.muted, borderColor: G.border }}>Back</Button>
        <Button variant="contained" onClick={() => setStep(2)} endIcon={<ArrowForwardIcon />}
          sx={{ borderRadius: G.radiusSm, textTransform: "none", fontWeight: 700, background: G.accent, flex: 2 }}>
          Next: Send Campaign
        </Button>
      </Box>
    </Box>,

    /* Step 2: Send Campaign */
    <Box key={2}>
      <Typography fontWeight={700} fontSize={14} color={G.text} mb={1.5}>Campaign Setup</Typography>
      <Typography fontSize={12} color={G.muted} fontWeight={600} textTransform="uppercase" letterSpacing="0.05em" mb={1}>Select Channels</Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
        {CHANNELS.map(ch => (
          <Box key={ch} onClick={() => setForm(p => ({
            ...p, channels: p.channels.includes(ch) ? p.channels.filter(c => c !== ch) : [...p.channels, ch]
          }))}
            sx={{
              px: 2, py: 0.8, borderRadius: "8px", cursor: "pointer", fontSize: 13, fontWeight: 600,
              background: form.channels.includes(ch) ? G.accent : "#f8fafc",
              color: form.channels.includes(ch) ? "#fff" : G.muted,
              border: `1.5px solid ${form.channels.includes(ch) ? G.accent : G.border}`,
              transition: "all 0.15s", display: "flex", alignItems: "center", gap: 0.5,
            }}>
            {form.channels.includes(ch) && <CheckIcon sx={{ fontSize: 14 }} />} {ch}
          </Box>
        ))}
      </Box>
      <TextField
        fullWidth multiline rows={4} size="small" label="Campaign Message"
        value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
        sx={{ ...inputSx, mb: 2 }}
        helperText="Use [Name] for personalization"
      />
      <Box sx={{ display: "flex", gap: 2, mb: 2.5, alignItems: "center" }}>
        <FormControlLabel
          control={<Checkbox checked={form.sendNow} onChange={e => setForm(p => ({ ...p, sendNow: e.target.checked }))} sx={{ color: G.accent, "&.Mui-checked": { color: G.accent } }} />}
          label={<Typography fontSize={13} fontWeight={600} color={G.text}>Send Now</Typography>}
        />
        {!form.sendNow && (
          <TextField size="small" label="Schedule At" type="datetime-local" value={form.scheduledAt}
            onChange={e => setForm(p => ({ ...p, scheduledAt: e.target.value }))}
            sx={{ ...inputSx, flex: 1 }} InputLabelProps={{ shrink: true }} />
        )}
      </Box>
      <Box sx={{ display: "flex", gap: 1 }}>
        <Button variant="outlined" onClick={() => setStep(1)} sx={{ borderRadius: G.radiusSm, textTransform: "none", fontWeight: 600, flex: 1, color: G.muted, borderColor: G.border }}>Back</Button>
        <Button variant="contained" onClick={sendCampaign} disabled={sending} startIcon={sending ? <CircularProgress size={16} sx={{ color: "#fff" }} /> : <SendIcon />}
          sx={{ borderRadius: G.radiusSm, textTransform: "none", fontWeight: 700, background: G.accent, flex: 2 }}>
          {sending ? "Sending..." : `Send to ${contacts.length} customers`}
        </Button>
      </Box>
    </Box>,
  ];

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: G.radius, overflow: "hidden" } }}>
        <Box sx={{ background: G.headerBg, px: 3, py: 2.5, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ width: 38, height: 38, borderRadius: "10px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CampaignIcon sx={{ color: "#fff", fontSize: 22 }} />
            </Box>
            <Box>
              <Typography fontWeight={800} fontSize={16} color="#fff">Campaign Flow</Typography>
              <Typography fontSize={11.5} color="rgba(255,255,255,0.7)">Assign → Send → Validate → Track</Typography>
            </Box>
          </Box>
          <IconButton onClick={onClose} sx={{ color: "rgba(255,255,255,0.8)" }}><CloseIcon /></IconButton>
        </Box>

        <DialogContent sx={{ pt: 2.5, pb: 2 }}>
          {done ? (
            <Box sx={{ textAlign: "center", py: 3 }}>
              <Box sx={{ width: 72, height: 72, borderRadius: "20px", bgcolor: "#d1fae5", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 2 }}>
                <VerifiedIcon sx={{ fontSize: 40, color: G.green }} />
              </Box>
              <Typography fontWeight={800} fontSize={20} color={G.text} mb={1}>Campaign Sent! 🎉</Typography>
              <Typography fontSize={14} color={G.muted} mb={3}>
                Coupon <strong>{offer?.coupon_code}</strong> sent to <strong>{contacts.length} customers</strong> via {form.channels.join(", ")}.
                Redemption tracking is now active.
              </Typography>
              <Box sx={{ textAlign: "left", borderRadius: G.radius, border: `1px solid ${G.border}`, p: 2.5, mb: 2.5 }}>
                <Typography fontWeight={700} fontSize={13} color={G.text} mb={1.5}>Redemption Flow</Typography>
                {[
                  { icon: "✅", label: "Offer Created",                done: true },
                  { icon: "✅", label: `${contacts.length} Coupons Generated`, done: true },
                  { icon: "✅", label: "Customers Assigned",            done: true },
                  { icon: "✅", label: "Campaign Sent",                  done: true },
                  { icon: "⏳", label: "Customer Purchases",             done: false },
                  { icon: "⏳", label: "POS Validates Coupon",           done: false },
                  { icon: "⏳", label: "Discount Applied",               done: false },
                  { icon: "⏳", label: "Analytics Updated",              done: false },
                ].map((s, i) => (
                  <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1.2, py: 0.6, borderBottom: i < 7 ? `1px dashed ${G.border}` : "none" }}>
                    <Typography fontSize={16}>{s.icon}</Typography>
                    <Typography fontSize={13} fontWeight={s.done ? 700 : 400} color={s.done ? G.text : G.muted}>{s.label}</Typography>
                    {s.done && <Box sx={{ ml: "auto", px: 1, py: 0.2, borderRadius: "4px", bgcolor: "#d1fae5", color: G.green, fontSize: 10, fontWeight: 700 }}>DONE</Box>}
                  </Box>
                ))}
              </Box>
              <Button variant="contained" onClick={onClose} fullWidth
                sx={{ borderRadius: G.radiusSm, textTransform: "none", fontWeight: 700, background: G.accent }}>
                Done
              </Button>
            </Box>
          ) : (
            <>
              <Box sx={{ display: "flex", gap: 0.5, mb: 2.5, p: 1.5, bgcolor: "#f8faff", borderRadius: "10px" }}>
                {["Offer", "Customers", "Send"].map((s, i) => (
                  <React.Fragment key={i}>
                    <Box sx={{ px: 1.5, py: 0.5, borderRadius: "7px", fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
                      bgcolor: step === i ? G.accent : step > i ? "#d1fae5" : "transparent",
                      color: step === i ? "#fff" : step > i ? G.green : G.muted,
                      cursor: step > i ? "pointer" : "default",
                    }} onClick={() => step > i && setStep(i)}>
                      {step > i ? "✓ " : `${i+1}. `}{s}
                    </Box>
                    {i < 2 && <ArrowForwardIcon sx={{ color: G.muted, fontSize: 14, alignSelf: "center" }} />}
                  </React.Fragment>
                ))}
              </Box>
              {stepContent[step]}
            </>
          )}
        </DialogContent>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))} sx={{ borderRadius: G.radiusSm, fontWeight: 600 }}>{snack.msg}</Alert>
      </Snackbar>
    </>
  );
}

/* ─── Redemption Pipeline Visual ─────────────────────────── */
function RedemptionPipeline({ records }) {
  const totalIssued   = records.reduce((a, b) => a + (Number(b.issued_count)   || 0), 0);
  const totalRedeemed = records.reduce((a, b) => a + (Number(b.redeemed_count) || 0), 0);
  const active        = records.filter(o => o.status === "Active").length;
  const pending       = totalIssued - totalRedeemed;

  const STAGES = [
    { label: "Marketing Team",           icon: "👥", value: records.length,   unit: "offers",           color: "#1e3a8a" },
    { label: "Coupons Generated",        icon: "🎟️", value: totalIssued,     unit: "issued",           color: "#0369a1" },
    { label: "Customers Assigned",       icon: "📋", value: totalIssued,     unit: "recipients",       color: "#0d9488" },
    { label: "Campaigns Sent",           icon: "📤", value: active,          unit: "active campaigns", color: "#059669" },
    { label: "Coupons in Circulation",   icon: "📲", value: pending,         unit: "pending use",      color: "#d97706" },
    { label: "POS Validations",          icon: "🏪", value: totalRedeemed,   unit: "validated",        color: "#9333ea" },
    { label: "Discounts Applied",        icon: "💸", value: totalRedeemed,   unit: "applied",          color: "#dc2626" },
    { label: "Redemptions Recorded",     icon: "📊", value: totalRedeemed,   unit: "recorded",         color: "#0f172a" },
  ];

  return (
    <Paper elevation={0} sx={{ borderRadius: G.radius, border: `1px solid ${G.border}`, p: 2.5, bgcolor: G.surface }}>
      <Typography fontWeight={800} fontSize={15} color={G.text} mb={0.5}>Redemption Pipeline</Typography>
      <Typography fontSize={12.5} color={G.muted} mb={2.5}>End-to-end offer → redemption flow overview</Typography>
      <Box sx={{ display: "flex", gap: 0, overflowX: "auto", pb: 1 }}>
        {STAGES.map((s, i) => (
          <Box key={i} sx={{ display: "flex", alignItems: "center", minWidth: 130 }}>
            <Box sx={{ flex: 1, textAlign: "center" }}>
              <Box sx={{ width: 48, height: 48, borderRadius: "14px", bgcolor: s.color, display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 1, fontSize: 22, boxShadow: `0 4px 12px ${s.color}44` }}>
                {s.icon}
              </Box>
              <Typography fontWeight={800} fontSize={18} color={G.text} lineHeight={1}>{s.value?.toLocaleString?.() || s.value}</Typography>
              <Typography fontSize={9.5} color={G.muted} mt={0.3} fontWeight={600} textTransform="uppercase" letterSpacing="0.03em">{s.unit}</Typography>
              <Typography fontSize={10.5} color={G.text} mt={0.3} fontWeight={600} lineHeight={1.2}>{s.label}</Typography>
            </Box>
            {i < STAGES.length - 1 && (
              <ArrowForwardIcon sx={{ color: "#94a3b8", fontSize: 16, mx: 0.5, flexShrink: 0 }} />
            )}
          </Box>
        ))}
      </Box>
    </Paper>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════ */
export default function OffersCoupons() {
  const [records, setRecords]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState("All");
  const [search, setSearch]       = useState("");
  const [view, setView]           = useState("list"); // "list" | "create"
  const [editId, setEditId]       = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [snack, setSnack]         = useState({ open: false, msg: "", severity: "success" });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [campaignOffer, setCampaignOffer] = useState(null);
  const [posOpen, setPosOpen]     = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const [saving, setSaving]         = useState(false);
  const [codeError, setCodeError]   = useState("");
  const [dateError, setDateError]   = useState("");
  const [productOptions, setProductOptions] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [auditLogs, setAuditLogs]   = useState([]);
  const [auditCouponId, setAuditCouponId] = useState(null);
  const [loadingAudit, setLoadingAudit]   = useState(false);
  const [whoModalRecord, setWhoModalRecord] = useState(null);

  const toast = (msg, severity = "success") => setSnack({ open: true, msg, severity });

  const load = () => {
    setLoading(true);
    API.get("/OfferCoupon")
      .then(({ data }) => setRecords(data || []))
      .catch(() => toast("Failed to load offers", "error"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  /* ── Auto-generate CSPRNG code on new form (PRD §9 NFR) ── */
  useEffect(() => {
    if (form.coupon_type === "Random" && !editId) {
      fetchSecureCode().then(code => setForm(p => ({ ...p, coupon_code: code })));
    }
  }, [form.coupon_type, editId]);

  /* ── Load audit log for a specific coupon ── */
  const loadAudit = (couponId) => {
    setAuditCouponId(couponId);
    setLoadingAudit(true);
    setActiveTab(2);
    API.get(`/OfferCoupon/${couponId}/audit`)
      .then(({ data }) => setAuditLogs(data || []))
      .catch(() => setAuditLogs([]))
      .finally(() => setLoadingAudit(false));
  };

  /* ── Load products when Specific Products OR Order Line selected ── */
  useEffect(() => {
    if ((form.applicability === "Specific Products" || form.applicability === "Order Line") && productOptions.length === 0) {
      setLoadingProducts(true);
      API.get("/Product")
        .then(({ data }) => setProductOptions(data || []))
        .catch(() => {})
        .finally(() => setLoadingProducts(false));
    }
  }, [form.applicability]);

  const handleOpenForm = (rec = null) => {
    setEditId(rec ? rec.id : null);
    if (productOptions.length === 0) {
      setLoadingProducts(true);
      API.get("/Product")
        .then(({ data }) => setProductOptions(data || []))
        .catch(() => {})
        .finally(() => setLoadingProducts(false));
    }
    if (rec) {
      setForm({
        ...rec,
        channels: rec.channels
          ? rec.channels.split(",").map(c => c.trim()).filter(Boolean)
          : [],
        specific_products: (() => {
          try { return JSON.parse(rec.specific_products || "[]"); }
          catch { return []; }
        })(),
      });
    } else {
      const instant = clientFallbackCode(10);
      setForm({ ...EMPTY_FORM, coupon_code: instant });
      fetchSecureCode(10).then(code => {
        setForm(prev => ({ ...prev, coupon_code: code }));
      }).catch(() => { /* keep instant fallback code */ });
    }
    setCodeError("");
    setDateError("");
    setView("create");
  };

  /* ── Uniqueness check — passes excludeId in edit mode (PRD §3.1.2 / §8.3) ── */
  const handleCodeBlur = async () => {
    const code = form.coupon_code.trim().toUpperCase();
    if (!code || form.coupon_type === "Random") return;
    try {
      const excludeId = editId || 0;
      const { data } = await API.get(`/OfferCoupon/check-code?code=${encodeURIComponent(code)}&excludeId=${excludeId}`);
      setCodeError(data?.exists ? "This coupon code is already in use. Please choose another." : "");
    } catch {
      setCodeError("");
    }
  };

  const validateDates = (from, to) => {
    if (!from || !to) return "Both start date and end date are required.";
    if (new Date(to) < new Date(from)) return "End date must be on or after the start date.";
    return "";
  };

  const handleSave = async () => {
    if (!form.offer_name.trim()) { toast("Offer Name is required.", "error"); return; }
    const dateErr = validateDates(form.valid_from, form.valid_to);
    if (dateErr) { setDateError(dateErr); toast(dateErr, "error"); return; }
    if (form.coupon_type === "Manual" && !form.coupon_code.trim()) {
      toast("Please enter a coupon code.", "error"); return;
    }
    if (codeError) { toast(codeError, "error"); return; }
    if (form.applicability === "Specific Products" && (!form.specific_products || form.specific_products.length === 0)) {
      toast("Please select at least one product for Specific Products applicability.", "error"); return;
    }

    const payload = {
      ...form,
      // Serialise channels array to comma-separated string for backend
      channels: Array.isArray(form.channels) ? form.channels.join(",") : form.channels,
      coupon_code: form.coupon_code.trim().toUpperCase(),
      specific_products: JSON.stringify(form.specific_products || []),
    };

    try {
      setSaving(true);
      if (editId) { await API.put(`/OfferCoupon/${editId}`, payload); toast("Offer updated successfully"); }
      else        { await API.post("/OfferCoupon", payload);           toast("Offer created successfully"); }
      setView("list");
      load();
    } catch { toast("Save failed. Please try again.", "error"); }
    finally  { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/OfferCoupon/${deleteTarget.id}`);
      toast("Offer deleted");
      setDeleteTarget(null);
      load();
    } catch { toast("Delete failed", "error"); }
  };

  const fld = k => e => {
    const val = e.target.value;
    setForm(p => ({ ...p, [k]: val }));
    if (k === "valid_from" || k === "valid_to") {
      const newFrom = k === "valid_from" ? val : form.valid_from;
      const newTo   = k === "valid_to"   ? val : form.valid_to;
      setDateError(validateDates(newFrom, newTo));
    }
  };

  /* Derived stats */
  const totalIssued    = records.reduce((a, b) => a + (Number(b.issued_count)   || 0), 0);
  const totalRedeemed  = records.reduce((a, b) => a + (Number(b.redeemed_count) || 0), 0);
  const redemptionRate = totalIssued ? Math.round((totalRedeemed / totalIssued) * 100) : 0;
  const counts = {
    active:    records.filter(o => o.status === "Active").length,
    issued:    totalIssued.toLocaleString(),
    redeemed:  totalRedeemed.toLocaleString(),
    rate:      `${redemptionRate}%`,
    scheduled: records.filter(o => o.status === "Scheduled").length,
  };

  const filtered = records
    .filter(o => filter === "All" || o.status === filter)
    .filter(o => !search || o.offer_name?.toLowerCase().includes(search.toLowerCase()) || o.coupon_code?.toLowerCase().includes(search.toLowerCase()));

  const TABS = [
    { label: "Offers & Coupons",   icon: <LocalOfferIcon sx={{ fontSize: 16 }} /> },
    { label: "Campaign Pipeline",  icon: <CampaignIcon sx={{ fontSize: 16 }} /> },
    { label: "Audit Log",          icon: <HistoryIcon sx={{ fontSize: 16 }} /> },
  ];

  /* PRD §4.1 / S28 — reactive display mode */
  const effectiveDisplay = (() => {
    if (form.applicability !== "Specific Products") return "text-only";
    if (form.display_product_images === "Yes" || form.display_product_images === "Auto") return "images";
    return "text-only";
  })();

  /* ─── FULL-PAGE REDIRECTION FORM VIEW (NO POPUP - MATCHING CREATE DEAL) ─── */
  if (view === "create") {
    return (
      <Box sx={{ background: "#F1F5F9", minHeight: "calc(100vh - 64px)", fontFamily: "'DM Sans', sans-serif" }}>
        {/* Banner matching Image 2 (Offers & Coupons Royal Navy Blue Theme) */}
        <Box sx={{ background: "linear-gradient(135deg, #0f1f5c 0%, #1a3a8f 50%, #2563eb 100%)", px: 3, py: 1.8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <IconButton size="small" onClick={() => setView("list")} sx={{ border: "1.5px solid rgba(255,255,255,.4)", borderRadius: "8px", p: .5, color: "#fff", "&:hover": { background: "rgba(255,255,255,.15)" } }}>
              <ArrowBackIcon sx={{ fontSize: 16 }} />
            </IconButton>
            <Typography sx={{ fontSize: "18px", fontWeight: 800, color: "#fff" }}>
              {editId ? "Edit Offer / Coupon" : "Create Offer / Coupon"}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <Button onClick={() => setView("list")} sx={{ color: "rgba(255,255,255,.85)", textTransform: "none", borderRadius: "8px", border: "1px solid rgba(255,255,255,.35)", px: 2.5, fontWeight: 700 }}>
              Cancel
            </Button>
            <Button variant="contained" onClick={handleSave} disabled={saving}
              sx={{ background: "#fff", textTransform: "none", borderRadius: "8px", fontWeight: 800, px: 3.5, color: "#1d4ed8", boxShadow: "0 2px 8px rgba(0,0,0,0.12)", "&:hover": { background: "#eff6ff" } }}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </Box>
        </Box>

        {/* Structured Centered Form Container (matching Image 2) */}
        <Box sx={{ px: { xs: 2, md: 4 }, py: 3, maxWidth: 1000, mx: "auto" }}>
          <Box sx={{ background: "#fff", border: "1px solid #DADCE0", borderRadius: "14px", p: { xs: 2.5, md: 4 }, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>

            {/* 1. Basic Information */}
            <SectionHead title="Offer / Opportunity Information" />
            <TwoCol>
              <FField label="Offer Name" required>
                <TextField size="small" fullWidth value={form.offer_name} onChange={fld("offer_name")} placeholder="Enter offer name" sx={inputSx} />
              </FField>
              <FField label="Offer Type">
                <FormControl size="small" fullWidth sx={inputSx}>
                  <Select value={form.offer_type} onChange={fld("offer_type")}>
                    {OFFER_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                  </Select>
                </FormControl>
              </FField>
            </TwoCol>

            <TwoCol>
              <FField label="Discount Value">
                <TextField size="small" fullWidth value={form.discount_value} onChange={fld("discount_value")} placeholder="e.g. 10% or ₹100" sx={inputSx} />
              </FField>
              <FField label="Status">
                <FormControl size="small" fullWidth sx={inputSx}>
                  <Select value={form.status} onChange={fld("status")}>
                    {OFFER_STATUSES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
              </FField>
            </TwoCol>

            <TwoCol>
              <FField label="Start Date" required>
                <TextField size="small" fullWidth type="date" value={form.valid_from} onChange={fld("valid_from")} InputLabelProps={{ shrink: true }} sx={inputSx} />
              </FField>
              <FField label="End Date" required>
                <TextField size="small" fullWidth type="date" value={form.valid_to} onChange={fld("valid_to")} InputLabelProps={{ shrink: true }} error={!!dateError} helperText={dateError} sx={inputSx} />
              </FField>
            </TwoCol>

            <TwoCol>
              <FField label="Stackable">
                <FormControl size="small" fullWidth sx={inputSx}>
                  <Select value={form.stackable || "No"} onChange={fld("stackable")}>
                    <MenuItem value="Yes">Yes</MenuItem>
                    <MenuItem value="No">No (default)</MenuItem>
                  </Select>
                </FormControl>
              </FField>
              <FField label="Segment Target">
                <FormControl size="small" fullWidth sx={inputSx}>
                  <Select value={form.segment_target || "All Customers"} onChange={fld("segment_target")}>
                    {SEGMENTS.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
              </FField>
            </TwoCol>

            {/* 2. Coupon Code Generation */}
            <SectionHead title="Coupon Code Generation" />
            <TwoCol>
              <FField label="Code Generation Mode">
                <FormControl component="fieldset" sx={radioGroupSx}>
                  <RadioGroup row value={form.coupon_type} onChange={e => {
                    const val = e.target.value;
                    setCodeError("");
                    setForm(p => ({ ...p, coupon_type: val, coupon_code: "" }));
                    if (val === "Random") fetchSecureCode().then(c => setForm(p => ({ ...p, coupon_code: c })));
                  }}>
                    <FormControlLabel value="Random" control={<Radio size="small" />} label="Auto-generated (Random)" />
                    <FormControlLabel value="Manual" control={<Radio size="small" />} label="Custom Code (Manual)" />
                  </RadioGroup>
                </FormControl>
              </FField>
              <FField label="Coupon Code" required>
                {form.coupon_type === "Random" ? (
                  <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                    <Box sx={{ flex: 1, px: 2, py: 1, borderRadius: G.radiusSm, background: "#eff6ff", border: `1.5px dashed #2563eb`, fontFamily: "monospace", fontSize: 15, fontWeight: 800, color: "#1d4ed8", letterSpacing: "0.15em", textAlign: "center" }}>
                      {form.coupon_code || "GENERATING..."}
                    </Box>
                    <Tooltip title="Regenerate code">
                      <IconButton size="small" onClick={() => fetchSecureCode().then(c => setForm(p => ({ ...p, coupon_code: c })))}
                        sx={{ color: "#2563eb", border: "1px solid #bfdbfe", borderRadius: "8px", p: 1, background: "#eff6ff" }}>
                        <ShuffleIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                ) : (
                  <TextField
                    size="small" value={form.coupon_code}
                    onChange={e => {
                      const v = e.target.value.replace(/[^A-Za-z0-9-]/g, "").toUpperCase();
                      setForm(p => ({ ...p, coupon_code: v }));
                      setCodeError("");
                    }}
                    onBlur={handleCodeBlur}
                    error={!!codeError}
                    helperText={codeError || "Letters, numbers and hyphens only"}
                    fullWidth sx={{ ...inputSx, "& input": { fontFamily: "monospace", fontWeight: 700, letterSpacing: "0.08em" } }}
                    placeholder="ENTER-COUPON-CODE"
                  />
                )}
              </FField>
            </TwoCol>

            {/* 3. Discount Applicability & Line-Level Items */}
            <SectionHead title="Discount Applicability & Product Selection" />
            <Box sx={{ mb: 2 }}>
              <FField label="Applicability Scope">
                <FormControl component="fieldset" sx={radioGroupSx} fullWidth>
                  <RadioGroup row value={form.applicability} onChange={e => setForm(p => ({ ...p, applicability: e.target.value }))}>
                    <FormControlLabel value="Order Line" control={<Radio size="small" />} label="Order Line (Line-Level Offer)" sx={{ "& .MuiFormControlLabel-label": { fontSize: 13, fontWeight: 700 } }} />
                    <FormControlLabel value="Order Value" control={<Radio size="small" />} label="Order Value (Total Cart Spend)" sx={{ "& .MuiFormControlLabel-label": { fontSize: 13, fontWeight: 700 } }} />
                    <FormControlLabel value="Specific Products" control={<Radio size="small" />} label="Specific Products (Selected SKUs)" sx={{ "& .MuiFormControlLabel-label": { fontSize: 13, fontWeight: 700 } }} />
                  </RadioGroup>
                </FormControl>
              </FField>
            </Box>

            {/* Product selection when Order Line OR Specific Products is selected */}
            {(form.applicability === "Order Line" || form.applicability === "Specific Products") && (
              <Box sx={{ p: 2.5, mb: 2.5, borderRadius: "10px", background: "#f8fafc", border: "1.5px dashed #2563eb" }}>
                <FField label={form.applicability === "Order Line" ? "Select Products & SKUs for Line Offer *" : "Select Specific Products *"} required>
                  <Autocomplete
                    multiple
                    size="small"
                    options={productOptions}
                    loading={loadingProducts}
                    getOptionLabel={opt => `${opt.name || opt.product_name || opt.productName || ""} (${opt.sku || opt.product_code || ""})`}
                    value={form.specific_products || []}
                    onChange={(_, newVal) => setForm(p => ({ ...p, specific_products: newVal }))}
                    isOptionEqualToValue={(opt, val) => (opt.sku || opt.product_code) === (val.sku || val.product_code)}
                    renderInput={params => (
                      <TextField {...params}
                        placeholder="Search product by name, barcode or SKU..."
                        sx={{ ...inputSx, background: "#ffffff" }}
                        InputProps={{ ...params.InputProps, endAdornment: <>{loadingProducts && <CircularProgress size={14} />}{params.InputProps.endAdornment}</> }} />
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((opt, i) => (
                        <Chip key={i}
                          label={`${opt.name || opt.product_name || opt.productName} · ${opt.sku || opt.product_code}`}
                          size="small" {...getTagProps({ index: i })}
                          sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 700, bgcolor: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe" }} />
                      ))
                    }
                  />
                </FField>

                <Box sx={{ mt: 1.5, p: 1.2, borderRadius: "6px", bgcolor: "#eff6ff", border: "1px solid #bfdbfe", display: "flex", alignItems: "center", gap: 1 }}>
                  <InfoOutlinedIcon sx={{ fontSize: 16, color: "#2563eb" }} />
                  <Typography fontSize={12} color="#1d4ed8" fontWeight={600}>
                    {form.applicability === "Order Line"
                      ? "In POS App: Any matching item added to cart will show this Line-Level Offer recommendation chip in Order Summary."
                      : "Matching is verified against product SKU during cart checkout and POS validation."}
                  </Typography>
                </Box>
              </Box>
            )}

            {/* 4. Qualification & Rule Engine */}
            <SectionHead title="Discount Rule & Qualifying Criteria" />
            <TwoCol>
              <FField label="Qualifying Criteria">
                <FormControl size="small" fullWidth sx={inputSx}>
                  <Select value={form.qualifying_criteria} onChange={e => setForm(p => ({ ...p, qualifying_criteria: e.target.value, qualifying_value: "" }))}>
                    {QUALIFYING_CRITERIA.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </FField>
              <FField label={`Qualifying Value (${form.qualifying_criteria || "Value"})`}>
                <TextField size="small" fullWidth value={form.qualifying_value || ""} onChange={fld("qualifying_value")} placeholder="e.g. 2 for Buy 2, 500 for spend" sx={inputSx} />
              </FField>
            </TwoCol>

            <TwoCol>
              <FField label="Applicable On">
                <FormControl size="small" fullWidth sx={inputSx}>
                  <Select value={form.applicable_on} onChange={fld("applicable_on")}>
                    {APPLICABLE_ON.map(a => <MenuItem key={a} value={a}>{a}</MenuItem>)}
                  </Select>
                </FormControl>
              </FField>
              <FField label="Customer Eligibility Notes">
                <TextField size="small" fullWidth value={form.eligibility} onChange={fld("eligibility")} placeholder="e.g. Gold tier only, Min cart ₹500" sx={inputSx} />
              </FField>
            </TwoCol>

            {/* 5. Channels & Spend Controls */}
            <SectionHead title="Channels & Usage Controls" />
            <Box sx={{ mb: 2 }}>
              <FField label="Channels">
                <ChannelPicker
                  value={Array.isArray(form.channels) ? form.channels : (form.channels || "").split(",").map(c => c.trim()).filter(Boolean)}
                  onChange={ch => setForm(p => ({ ...p, channels: ch }))}
                />
              </FField>
            </Box>

            <TwoCol>
              <FField label="Min Spend (₹)">
                <TextField size="small" fullWidth value={form.min_spend} onChange={fld("min_spend")} placeholder="e.g. 500" sx={inputSx} />
              </FField>
              <FField label="Max Uses">
                <TextField size="small" fullWidth type="number" value={form.max_uses} onChange={fld("max_uses")} placeholder="e.g. 100" sx={inputSx} />
              </FField>
            </TwoCol>

            <TwoCol>
              <FField label="Issued Count">
                <TextField size="small" fullWidth type="number" value={form.issued_count} onChange={fld("issued_count")} sx={inputSx} />
              </FField>
              <FField label="Redeemed Count">
                <TextField size="small" fullWidth type="number" value={form.redeemed_count} onChange={fld("redeemed_count")} sx={inputSx} />
              </FField>
            </TwoCol>

          </Box>
        </Box>

        <Snackbar open={snack.open} autoHideDuration={3000} onClose={() => setSnack(p => ({ ...p, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
          <Alert severity={snack.severity} onClose={() => setSnack(p => ({ ...p, open: false }))} sx={{ borderRadius: "8px", fontWeight: 600 }}>
            {snack.msg}
          </Alert>
        </Snackbar>
      </Box>
    );
  }

  /* ─────────────────── RENDER ─────────────────────────── */
  return (
    <Box sx={{ minHeight: "100vh", background: G.bg, fontFamily: "'DM Sans', 'Inter', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      {/* ── Header ── */}
      <Box sx={{ background: G.headerBg, px: { xs: 2, md: 4 }, pt: 3, pb: 0 }}>
        <Box sx={{ maxWidth: 1300, mx: "auto" }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Box sx={{ width: 44, height: 44, borderRadius: "10px", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <LocalOfferIcon sx={{ color: "#fff", fontSize: 26 }} />
              </Box>
              <Box>
                <Typography variant="h5" fontWeight={800} color="#fff" letterSpacing="-0.3px" sx={{ fontFamily: "'DM Sans', sans-serif" }}>Offers & Coupons</Typography>
                <Typography fontSize={13} color="rgba(255,255,255,0.7)">Create promotions → Send campaigns → POS validate → Track redemptions</Typography>
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <Button variant="outlined" startIcon={<StorefrontIcon />} onClick={() => setPosOpen(true)}
                sx={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", fontWeight: 700, borderRadius: "10px", px: 2.5, py: 1, textTransform: "none", fontSize: 14, "&:hover": { background: "rgba(255,255,255,0.2)" } }}>
                POS Validate
              </Button>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenForm()}
                sx={{ background: "#fff", color: G.accent, fontWeight: 700, borderRadius: "10px", px: 2.5, py: 1, textTransform: "none", fontSize: 14, boxShadow: "none", "&:hover": { background: "#f0f4ff", boxShadow: "none" } }}>
                New Offer
              </Button>
            </Box>
          </Box>

          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}
            sx={{
              "& .MuiTab-root": { color: "rgba(255,255,255,0.55)", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 13, textTransform: "none", minHeight: 42, py: 1 },
              "& .Mui-selected": { color: "#fff !important" },
              "& .MuiTabs-indicator": { backgroundColor: "#fff", height: 2.5, borderRadius: "2px 2px 0 0" },
            }}>
            {TABS.map((t, i) => <Tab key={i} label={t.label} icon={t.icon} iconPosition="start" />)}
          </Tabs>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 1300, mx: "auto", px: { xs: 2, md: 4 }, py: 3 }}>

        {/* ══ TAB 0: Offers & Coupons ══ */}
        {activeTab === 0 && (
          <>
            <Grid container spacing={2} mb={3}>
              {KPI_CARDS.map(({ key, label, icon: Icon, bg }) => (
                <Grid item xs={6} sm={4} md key={key}>
                  <Paper elevation={0} sx={{ background: bg, borderRadius: G.radius, p: 2.5, display: "flex", alignItems: "center", gap: 2, boxShadow: "0 4px 20px rgba(0,0,0,0.12)", transition: "transform 0.2s", "&:hover": { transform: "translateY(-2px)" } }}>
                    <Box sx={{ width: 48, height: 48, borderRadius: "12px", background: "rgba(255,255,255,0.16)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon sx={{ color: "#fff", fontSize: 26 }} />
                    </Box>
                    <Box>
                      <Typography fontSize={28} fontWeight={800} color="#fff" lineHeight={1}>{counts[key]}</Typography>
                      <Typography fontSize={12} color="rgba(255,255,255,0.8)" fontWeight={500} mt={0.3}>{label}</Typography>
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>

            <Paper elevation={0} sx={{ borderRadius: G.radius, p: 2.5, mb: 2.5, border: `1px solid ${G.border}`, background: G.surface }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                <Typography fontWeight={700} fontSize={13.5} color={G.text}>Overall Redemption Rate</Typography>
                <Typography fontWeight={700} fontSize={13.5} color="#7c3aed">{redemptionRate}%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={redemptionRate}
                sx={{ borderRadius: 4, height: 8, background: "#e2e8f0", "& .MuiLinearProgress-bar": { background: "linear-gradient(90deg,#2563eb,#7c3aed)", borderRadius: 4 } }} />
              <Typography fontSize={11.5} color={G.muted} mt={0.8}>{totalRedeemed.toLocaleString()} redeemed out of {totalIssued.toLocaleString()} issued</Typography>
            </Paper>

            <Paper elevation={0} sx={{ border: `1px solid ${G.border}`, borderRadius: G.radius, background: G.surface, overflow: "hidden" }}>
              <Box sx={{ px: 2.5, pt: 2.5, pb: 2, display: "flex", flexWrap: "wrap", gap: 1.5, justifyContent: "space-between", alignItems: "center" }}>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {["All", "Active", "Scheduled", "Expired", "Paused"].map(fl => (
                    <Box key={fl} onClick={() => setFilter(fl)} sx={{
                      px: 2, py: 0.6, borderRadius: "8px", cursor: "pointer", fontSize: 13, fontWeight: 600,
                      background: filter === fl ? G.accent : "transparent",
                      color: filter === fl ? "#fff" : G.muted,
                      border: `1.5px solid ${filter === fl ? G.accent : G.border}`,
                      transition: "all 0.15s",
                    }}>{fl}</Box>
                  ))}
                </Box>
                <TextField size="small" placeholder="Search offers, coupon codes…" value={search} onChange={e => setSearch(e.target.value)}
                  InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18, color: G.muted }} /></InputAdornment>, sx: { borderRadius: "10px", fontSize: 13, background: "#f8fafc" } }}
                  sx={{ width: 260, "& .MuiOutlinedInput-root": { borderRadius: "10px" } }} />
              </Box>

              {loading ? (
                <Box sx={{ textAlign: "center", py: 8 }}><CircularProgress sx={{ color: G.accent }} /></Box>
              ) : filtered.length === 0 ? (
                <Box sx={{ py: 8, textAlign: "center" }}>
                  <LocalOfferIcon sx={{ fontSize: 52, color: "#cbd5e1", mb: 1.5 }} />
                  <Typography color={G.muted} fontWeight={600}>No offers found</Typography>
                  <Typography fontSize={13} color="#94a3b8">Try a different filter or create a new offer</Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ background: "#f8fafc" }}>
                        {["Offer", "Type", "Coupon Code", "Discount", "Applicability", "Channels", "Issued / Redeemed", "Valid To", "Status", "Actions"].map(h => (
                          <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: G.muted, textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, borderBottom: `1.5px solid ${G.border}` }}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filtered.map(row => (
                        <TableRow key={row.id} hover sx={{ "&:hover": { background: "#f8fafc" } }}>
                          <TableCell>
                            <Typography fontWeight={700} fontSize={13} color={G.text}>{row.offer_name}</Typography>
                            {row.eligibility && <Typography fontSize={11} color={G.muted}>{row.eligibility}</Typography>}
                            <Box component="span" sx={{ display: "inline-block", mt: 0.3, px: 1, py: 0.2, borderRadius: "4px", fontSize: 10, fontWeight: 700, background: row.coupon_type === "Random" ? "#f0fdf4" : "#eff6ff", color: row.coupon_type === "Random" ? "#15803d" : "#1d4ed8", border: `1px solid ${row.coupon_type === "Random" ? "#bbf7d0" : "#bfdbfe"}` }}>
                              {row.coupon_type || "Manual"}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box component="span" sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 600, background: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0" }}>{row.offer_type}</Box>
                          </TableCell>
                          <TableCell><CouponCode code={row.coupon_code} copyable /></TableCell>
                          <TableCell sx={{ fontWeight: 700, fontSize: 13, color: G.text }}>{row.discount_value}</TableCell>
                          <TableCell>
                            <Box component="span" sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 600, background: "#faf5ff", color: "#6d28d9", border: "1px solid #ddd6fe" }}>
                              {row.applicability || "Order Value"}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box sx={{ display: "flex", flexWrap: "wrap" }}>
                              {(row.channels || "").split(",").map(ch => ch.trim()).filter(Boolean).map(ch => <ChannelBadge key={ch} channel={ch} />)}
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Typography fontSize={12} color={G.text} fontWeight={600}>
                              {(Number(row.issued_count) || 0).toLocaleString()}
                              <Box component="span" sx={{ color: G.muted, fontWeight: 400 }}> / </Box>
                              {(Number(row.redeemed_count) || 0).toLocaleString()}
                            </Typography>
                            <LinearProgress variant="determinate"
                              value={row.issued_count ? Math.round((row.redeemed_count / row.issued_count) * 100) : 0}
                              sx={{ mt: 0.5, height: 3, borderRadius: 2, bgcolor: "#e2e8f0", "& .MuiLinearProgress-bar": { background: "#7c3aed", borderRadius: 2 } }} />
                          </TableCell>
                          <TableCell sx={{ fontSize: 12, color: G.muted }}>{row.valid_to || <span style={{ color: "#94a3b8" }}>—</span>}</TableCell>
                          <TableCell><StatusChip label={row.status} /></TableCell>
                          <TableCell>
                            <Box sx={{ display: "flex", gap: 0.5 }}>
                              <AuditWhoButton iconSize={16} style={{ width: 30, height: 30 }} onClick={() => setWhoModalRecord(row)} />
                              <Tooltip title="Audit Log">
                                <IconButton size="small" onClick={() => loadAudit(row.id)} sx={{ color: G.purple, "&:hover": { background: "#f5f3ff" } }}>
                                  <HistoryIcon sx={{ fontSize: 17 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Send Campaign">
                                <IconButton size="small" onClick={() => setCampaignOffer(row)} sx={{ color: G.green, "&:hover": { background: "#d1fae5" } }}>
                                  <SendIcon sx={{ fontSize: 17 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit">
                                <IconButton size="small" onClick={() => handleOpenForm(row)} sx={{ color: G.accent, "&:hover": { background: "#dbeafe" } }}>
                                  <EditIcon sx={{ fontSize: 17 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton size="small" onClick={() => setDeleteTarget(row)} sx={{ color: G.red, "&:hover": { background: "#fee2e2" } }}>
                                  <DeleteIcon sx={{ fontSize: 17 }} />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>
          </>
        )}

        {/* ══ TAB 1: Campaign Pipeline ══ */}
        {activeTab === 1 && (
          <>
            <RedemptionPipeline records={records} />
            <Box sx={{ mt: 3 }}>
              <Typography fontWeight={800} fontSize={15} color={G.text} mb={2}>Quick Campaign Actions</Typography>
              <Grid container spacing={2}>
                {records.filter(o => o.status === "Active").slice(0, 6).map(offer => (
                  <Grid item xs={12} sm={6} md={4} key={offer.id}>
                    <Paper elevation={0} sx={{ borderRadius: G.radius, p: 2.5, border: `1px solid ${G.border}`, bgcolor: G.surface, "&:hover": { boxShadow: "0 6px 24px rgba(37,99,235,0.1)" }, transition: "box-shadow 0.2s" }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
                        <Box>
                          <Typography fontWeight={700} fontSize={14} color={G.text}>{offer.offer_name}</Typography>
                          <Typography fontSize={11} color={G.muted}>{offer.offer_type}</Typography>
                        </Box>
                        <StatusChip label={offer.status} />
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
                        <Box>
                          <Typography fontSize={10} color={G.muted} textTransform="uppercase" letterSpacing="0.04em" fontWeight={600}>Discount</Typography>
                          <Typography fontSize={14} fontWeight={800} color={G.text}>{offer.discount_value}</Typography>
                        </Box>
                        <Box>
                          <Typography fontSize={10} color={G.muted} textTransform="uppercase" letterSpacing="0.04em" fontWeight={600}>Redeemed</Typography>
                          <Typography fontSize={14} fontWeight={800} color={G.text}>{offer.redeemed_count || 0} / {offer.issued_count || 0}</Typography>
                        </Box>
                        <Box>
                          <CouponCode code={offer.coupon_code} copyable />
                        </Box>
                      </Box>
                      <Button fullWidth variant="contained" size="small" startIcon={<SendIcon />} onClick={() => setCampaignOffer(offer)}
                        sx={{ borderRadius: G.radiusSm, textTransform: "none", fontWeight: 700, background: G.accent, fontSize: 12 }}>
                        Send Campaign
                      </Button>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
              {records.filter(o => o.status === "Active").length === 0 && (
                <Paper elevation={0} sx={{ borderRadius: G.radius, p: 6, textAlign: "center", border: `1px solid ${G.border}`, bgcolor: G.surface }}>
                  <CampaignIcon sx={{ fontSize: 52, color: "#cbd5e1", mb: 1.5 }} />
                  <Typography color={G.muted} fontWeight={600}>No active offers</Typography>
                  <Typography fontSize={13} color="#94a3b8">Create and activate an offer to run campaigns</Typography>
                </Paper>
              )}
            </Box>
          </>
        )}

        {/* ══ TAB 2: Audit Log (PRD §9 NFR) ══ */}
        {activeTab === 2 && (
          <>
            <Paper elevation={0} sx={{ borderRadius: G.radius, border: `1px solid ${G.border}`, background: G.surface, overflow: "hidden" }}>
              <Box sx={{ px: 2.5, pt: 2.5, pb: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Box>
                  <Typography fontWeight={800} fontSize={15} color={G.text}>Audit Log</Typography>
                  <Typography fontSize={12.5} color={G.muted}>
                    {auditCouponId
                      ? `Showing history for coupon #${auditCouponId}. Click the history icon on any row to switch.`
                      : "Click the history icon (🕓) on any offer row to load its audit trail."}
                  </Typography>
                </Box>
                {auditCouponId && (
                  <Box sx={{ px: 1.5, py: 0.5, borderRadius: "6px", bgcolor: "#f5f3ff", color: G.purple, fontSize: 12, fontWeight: 700, border: "1px solid #ddd6fe" }}>
                    Coupon #{auditCouponId}
                  </Box>
                )}
              </Box>

              {loadingAudit ? (
                <Box sx={{ textAlign: "center", py: 6 }}><CircularProgress sx={{ color: G.purple }} /></Box>
              ) : !auditCouponId ? (
                <Box sx={{ py: 8, textAlign: "center" }}>
                  <HistoryIcon sx={{ fontSize: 52, color: "#cbd5e1", mb: 1.5 }} />
                  <Typography color={G.muted} fontWeight={600}>No coupon selected</Typography>
                  <Typography fontSize={13} color="#94a3b8">Click the history icon on any offer to view its log</Typography>
                </Box>
              ) : auditLogs.length === 0 ? (
                <Box sx={{ py: 8, textAlign: "center" }}>
                  <HistoryIcon sx={{ fontSize: 52, color: "#cbd5e1", mb: 1.5 }} />
                  <Typography color={G.muted} fontWeight={600}>No audit entries yet</Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ background: "#f8fafc" }}>
                        {["#", "Action", "Description", "Actor", "Timestamp"].map(h => (
                          <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: G.muted, textTransform: "uppercase", letterSpacing: "0.05em", py: 1.5, borderBottom: `1.5px solid ${G.border}` }}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {auditLogs.map((log, idx) => {
                        const ACTION_COLORS = {
                          CREATE:          { bg: "#d1fae5", color: "#065f46", border: "#a7f3d0" },
                          UPDATE:          { bg: "#dbeafe", color: "#1e40af", border: "#bfdbfe" },
                          ACTIVATE:        { bg: "#d1fae5", color: "#065f46", border: "#a7f3d0" },
                          DEACTIVATE:      { bg: "#fee2e2", color: "#991b1b", border: "#fecaca" },
                          REDEEM:          { bg: "#fef3c7", color: "#92400e", border: "#fde68a" },
                          DELETE:          { bg: "#fee2e2", color: "#991b1b", border: "#fecaca" },
                          VALIDATE_FAIL:   { bg: "#fff7ed", color: "#9a3412", border: "#fed7aa" },
                        };
                        const ac = ACTION_COLORS[log.action] || { bg: "#f1f5f9", color: "#475569", border: "#e2e8f0" };
                        return (
                          <TableRow key={log.id} hover sx={{ "&:hover": { background: "#f8fafc" } }}>
                            <TableCell sx={{ fontSize: 12, color: G.muted }}>{auditLogs.length - idx}</TableCell>
                            <TableCell>
                              <Box component="span" sx={{ px: 1.2, py: 0.3, borderRadius: "6px", fontSize: 11, fontWeight: 700, background: ac.bg, color: ac.color, border: `1px solid ${ac.border}` }}>
                                {log.action}
                              </Box>
                            </TableCell>
                            <TableCell sx={{ fontSize: 12.5, color: G.text, maxWidth: 320 }}>{log.description || "—"}</TableCell>
                            <TableCell>
                              <Typography fontSize={12.5} fontWeight={600} color={G.text}>{log.actorName || "System"}</Typography>
                              {log.actorUserId && <Typography fontSize={11} color={G.muted}>ID: {log.actorUserId}</Typography>}
                            </TableCell>
                            <TableCell sx={{ fontSize: 12, color: G.muted, whiteSpace: "nowrap" }}>
                              {log.createdAt ? new Date(log.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Paper>
          </>
        )}
      </Box>


      {/* ── Delete Dialog ── */}
      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: G.radius } }}>
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
            <Box sx={{ width: 40, height: 40, borderRadius: "10px", background: "#fee2e218", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <WarningAmberIcon sx={{ color: G.red, fontSize: 22 }} />
            </Box>
            <Typography fontWeight={700} fontSize={16} color={G.text}>Delete Offer</Typography>
          </Box>
          <Typography fontSize={13.5} color={G.muted} sx={{ mb: 2.5, ml: "52px" }}>
            Permanently remove <strong>"{deleteTarget?.offer_name}"</strong>? This cannot be undone.
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Box sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end" }}>
            <Button onClick={() => setDeleteTarget(null)} variant="outlined" size="small" sx={{ borderRadius: "8px", textTransform: "none", fontWeight: 600, color: G.muted, borderColor: G.border }}>Cancel</Button>
            <Button onClick={handleDelete} variant="contained" size="small" sx={{ borderRadius: "8px", textTransform: "none", fontWeight: 600, background: G.red, "&:hover": { background: "#b91c1c" } }}>Delete</Button>
          </Box>
        </Box>
      </Dialog>

      {/* ── Campaign Flow Dialog ── */}
      <CampaignFlowDialog open={!!campaignOffer} onClose={() => { setCampaignOffer(null); load(); }} offer={campaignOffer} />

      {/* ── POS Validation Dialog ── */}
      <POSValidateDialog open={posOpen} onClose={() => { setPosOpen(false); load(); }} offers={records} />

      {/* ── Audit Who Modal ── */}
      <AuditWhoModal open={!!whoModalRecord} onClose={() => setWhoModalRecord(null)} record={whoModalRecord} />

      {/* ── Snackbar ── */}
      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))} sx={{ borderRadius: G.radiusSm, fontWeight: 600 }}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}