import React, { useState, useEffect } from "react";
import {
  Box, Typography, Paper, Grid, Switch,
  Button, Chip, Divider, Snackbar, Alert,
  Card, CardContent, CircularProgress,
  FormControlLabel, Checkbox
} from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import BusinessIcon from "@mui/icons-material/Business";
import StorefrontIcon from "@mui/icons-material/Storefront";
import LoyaltyIcon from "@mui/icons-material/Loyalty";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import GroupIcon from "@mui/icons-material/Group";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import WebIcon from "@mui/icons-material/Web";
import SaveIcon from "@mui/icons-material/Save";
import CampaignIcon from "@mui/icons-material/Campaign";
import InventoryIcon from "@mui/icons-material/Inventory";
import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import MiscellaneousServicesIcon from "@mui/icons-material/MiscellaneousServices";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import BadgeIcon from "@mui/icons-material/Badge";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import LockIcon from "@mui/icons-material/Lock";
import API from "../../api/api";
import { setAuthItem } from "../../auth/authUtils";

const GRADIENT = "linear-gradient(135deg, #1a2a6c 0%, #1565C0 40%, #0097A7 100%)";
const PURPLE = "#5c6bc0";
const PURPLE_LIGHT = "#e8eaf6";
const PURPLE_MID = "#7986cb";
const SURFACE = "#ffffff";
const BG = "#f0f2f8";
const BORDER = "#e0e4f0";
const TEXT_PRI = "#1a1f3c";
const TEXT_SEC = "#5a6282";

const ORG_TYPES = [
  {
    key: "B2B",
    label: "B2B",
    color: "#1565C0", bg: "#e3f0fd", border: "#90caf9",
    icon: <BusinessIcon sx={{ fontSize: 18 }} />,
    desc: "Pipeline CRM — leads, deals, companies, contacts",
  },
  {
    key: "B2C",
    label: "B2C",
    color: "#2e7d32", bg: "#e8f5e9", border: "#a5d6a7",
    icon: <StorefrontIcon sx={{ fontSize: 18 }} />,
    desc: "Retail CRM — customers, loyalty, POS, campaigns",
  },
  {
    key: "Marketing",
    label: "Marketing",
    color: "#c62828", bg: "#ffebee", border: "#ef9a9a",
    icon: <CampaignIcon sx={{ fontSize: 18 }} />,
    desc: "Marketing automation, campaigns and lead nurturing",
  },
  {
    key: "Inventory Management",
    label: "Inventory Management",
    color: "#e65100", bg: "#fff3e0", border: "#ffcc80",
    icon: <InventoryIcon sx={{ fontSize: 18 }} />,
    desc: "Stock tracking, warehousing and supply chain",
  },
  {
    key: "Transportation Management",
    label: "Transportation Management",
    color: "#1d4ed8", bg: "#eff6ff", border: "#93c5fd",
    icon: <LocalShippingIcon sx={{ fontSize: 18 }} />,
    desc: "Waypoint TMS — multimodal routing, load planning, freight audit, dock & yard",
  },
  {
    key: "Finance Management",
    label: "Finance Management",
    color: "#4F46E5", bg: "#eef2ff", border: "#c7d2fe",
    icon: <AccountBalanceWalletIcon sx={{ fontSize: 18 }} />,
    desc: "General Ledger, Accounts Payable, Chart of Accounts & Financial Reporting",
  },
  {
    key: "Sales Force Automation",
    label: "Sales Force Automation",
    color: "#4a148c", bg: "#f3e5f5", border: "#ce93d8",
    icon: <AutoGraphIcon sx={{ fontSize: 18 }} />,
    desc: "Sales pipelines, forecasting and territory management",
  },
  {
    key: "Sales Funnel",
    label: "Sales Funnel",
    color: "#7E22CE", bg: "#FAF5FF", border: "#E9D5FF",
    icon: <PeopleAltIcon sx={{ fontSize: 18 }} />,
    desc: "Prospect tracking, follow-ups, meetings and opportunity conversion",
  },
  {
    key: "Service Management",
    label: "Service Management",
    color: "#0F766E", bg: "#F0FDFA", border: "#99F6E4",
    icon: <MiscellaneousServicesIcon sx={{ fontSize: 18 }} />,
    desc: "Pre-sale & after-sale service workflows, tickets, SLA, field service and billing",
  },
  {
    key: "HRMS",
    label: "Human Resource Management System",
    color: "#be185d", bg: "#fce7f3", border: "#fbcfe8",
    icon: <BadgeIcon sx={{ fontSize: 18 }} />,
    desc: "Human resources management system — employee management, payroll, leave & performance",
  },
  {
    key: "Warranty Management",
    label: "Warranty Management",
    color: "#D97706", bg: "#FFFBEB", border: "#FDE68A",
    icon: <VerifiedUserIcon sx={{ fontSize: 18 }} />,
    desc: "End-to-end warranty lifecycle, installed base, claims, FIR inspection, replacement & portal",
  },
];

// ─── Module definitions — each has allowedOrgTypes controlling visibility ─────
const ALL_MODULES = [
  {
    key: "enable_pos",
    label: "POS Integration",
    icon: <PointOfSaleIcon sx={{ fontSize: 18 }} />,
    desc: "Point-of-sale terminal events and billing",
    allowedOrgTypes: ["B2C", "Inventory Management"],
  },
  {
    key: "enable_loyalty",
    label: "Loyalty Program",
    icon: <LoyaltyIcon sx={{ fontSize: 18 }} />,
    desc: "Points, tiers, accrual and redemption",
    allowedOrgTypes: ["B2C", "Marketing"],
  },
  {
    key: "enable_household",
    label: "Household / Groups",
    icon: <GroupIcon sx={{ fontSize: 18 }} />,
    desc: "Family-level customer grouping",
    allowedOrgTypes: ["B2C", "B2B"],
  },
  {
    key: "enable_webshop",
    label: "Webshop / Online",
    icon: <WebIcon sx={{ fontSize: 18 }} />,
    desc: "Cart, online orders, abandonment recovery",
    allowedOrgTypes: ["B2C", "Inventory Management", "Sales Force Automation"],
  },
  {
    key: "enable_abm",
    label: "ABM (B2B Accounts)",
    icon: <BusinessIcon sx={{ fontSize: 18 }} />,
    desc: "Account-based marketing for B2B",
    allowedOrgTypes: ["B2B", "Marketing", "Sales Force Automation"],
  },
  {
    key: "enable_price_lists",
    label: "Price Lists",
    icon: <LocalOfferIcon sx={{ fontSize: 18 }} />,
    desc: "Custom pricing per segment or channel",
    allowedOrgTypes: ["B2B", "B2C", "Inventory Management", "Sales Force Automation"],
  },
  {
    key: "enable_campaigns",
    label: "Campaigns",
    icon: <CampaignIcon sx={{ fontSize: 18 }} />,
    desc: "Email, SMS and push marketing campaigns",
    allowedOrgTypes: ["Marketing", "B2C", "Sales Force Automation"],
  },
  {
    key: "enable_inventory",
    label: "Inventory Tracking",
    icon: <InventoryIcon sx={{ fontSize: 18 }} />,
    desc: "Real-time stock levels and replenishment alerts",
    allowedOrgTypes: ["Inventory Management"],
  },
  {
    key: "enable_sfa",
    label: "Sales Automation",
    icon: <AutoGraphIcon sx={{ fontSize: 18 }} />,
    desc: "Automated follow-ups, tasks and deal scoring",
    allowedOrgTypes: ["Sales Force Automation", "B2B"],
  },
  {
    key: "enable_cart",
    label: "Cart Management",
    icon: <ShoppingCartIcon sx={{ fontSize: 18 }} />,
    desc: "Manage online and offline shopping carts",
    allowedOrgTypes: ["B2C", "Inventory Management"],
  },
  // ── Hospital Management module ──────────────────────────────────────────────
  {
    key: "enable_hospital_management",
    label: "Hospital Management",
    icon: <LocalHospitalIcon sx={{ fontSize: 18 }} />,
    desc: "Patients, doctors, OPD/IPD, pharmacy, billing, lab and ward management",
    allowedOrgTypes: ["Service Management"],
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function PageHeader({ onSave }) {
  return (
    <Box
      sx={{
        background: GRADIENT,
        borderRadius: "14px",
        px: 3, py: 2.2, mb: 3,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 4px 24px rgba(26,42,108,0.18)",
        position: "relative", overflow: "hidden",
        "&::after": {
          content: '""', position: "absolute",
          top: "-40%", right: "8%",
          width: 220, height: 220,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.07)",
          pointerEvents: "none",
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, zIndex: 1 }}>
        <Box sx={{
          width: 38, height: 38, borderRadius: "10px",
          background: "rgba(255,255,255,0.15)",
          display: "flex", alignItems: "center", justifyContent: "center",
          backdropFilter: "blur(4px)",
        }}>
          <SettingsIcon sx={{ color: "#fff", fontSize: 20 }} />
        </Box>
        <Box>
          <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "1.1rem", lineHeight: 1.2 }}>
            Organisation Setup
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.78)", fontSize: "0.78rem", mt: 0.3 }}>
            Configure CRM mode and feature toggles for your organisation
          </Typography>
        </Box>
      </Box>
      <Button
        variant="contained"
        startIcon={<SaveIcon sx={{ fontSize: 16 }} />}
        onClick={onSave}
        sx={{
          background: "#fff", color: "#1565C0",
          fontWeight: 700, fontSize: "0.82rem",
          borderRadius: "8px", px: 2.2, py: 0.9,
          textTransform: "none", boxShadow: "none", zIndex: 1,
          "&:hover": { background: "rgba(255,255,255,0.9)", boxShadow: "none" },
        }}
      >
        Save Configuration
      </Button>
    </Box>
  );
}

function SectionCard({ title, subtitle, children }) {
  return (
    <Paper elevation={0} sx={{ border: `1px solid ${BORDER}`, borderRadius: "12px", p: 2.5, mb: 2.5, background: SURFACE }}>
      <Typography sx={{ fontWeight: 700, fontSize: "0.92rem", color: TEXT_PRI, mb: 0.4 }}>{title}</Typography>
      {subtitle && <Typography sx={{ fontSize: "0.78rem", color: TEXT_SEC, mb: 2 }}>{subtitle}</Typography>}
      <Divider sx={{ mb: 2, borderColor: BORDER }} />
      {children}
    </Paper>
  );
}

/** Org type checkbox card */
function OrgTypeCard({ cfg, checked, onChange }) {
  return (
    <Box
      onClick={onChange}
      sx={{
        display: "flex", alignItems: "flex-start", gap: 1.2,
        px: 2, py: 1.5,
        borderRadius: "10px",
        border: `1.5px solid ${checked ? cfg.border : BORDER}`,
        background: checked ? cfg.bg : "#fafbff",
        cursor: "pointer",
        transition: "all 0.18s",
        userSelect: "none",
        "&:hover": { background: cfg.bg, borderColor: cfg.border },
      }}
    >
      <Checkbox
        checked={checked}
        onChange={onChange}
        onClick={e => e.stopPropagation()}
        size="small"
        sx={{
          p: 0, mt: 0.2,
          color: checked ? cfg.color : "#aab0cc",
          "&.Mui-checked": { color: cfg.color },
        }}
      />
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
        <Box sx={{
          width: 30, height: 30, borderRadius: "7px",
          background: checked ? cfg.color : "#e8eaf0",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0, transition: "background 0.18s",
          "& svg": { color: checked ? "#fff" : "#9fa8c0" },
        }}>
          {cfg.icon}
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: "0.84rem", color: checked ? TEXT_PRI : "#8a92b2", lineHeight: 1.3 }}>
            {cfg.label}
          </Typography>
          <Typography sx={{ fontSize: "0.72rem", color: TEXT_SEC, mt: 0.2 }}>{cfg.desc}</Typography>
        </Box>
      </Box>
    </Box>
  );
}

/** Feature toggle card */
function FeatureCard({ meta, enabled, onToggle }) {
  const isHospital = meta.key === "enable_hospital_management";
  const cardColor = isHospital ? "#0F766E" : PURPLE;
  const cardBg = isHospital ? "#F0FDFA" : PURPLE_LIGHT;
  const cardBorder = isHospital ? "#14B8A6" : PURPLE_MID;

  return (
    <Card
      elevation={0}
      onClick={onToggle}
      sx={{
        border: `1.5px solid ${enabled ? cardBorder : BORDER}`,
        borderRadius: "10px",
        background: enabled ? cardBg : "#fafbff",
        cursor: "pointer",
        transition: "all 0.18s",
        "&:hover": {
          borderColor: cardBorder, background: cardBg,
          transform: "translateY(-1px)",
          boxShadow: `0 3px 10px ${cardColor}22`,
        },
      }}
    >
      <CardContent sx={{ py: 1.5, px: 2, "&:last-child": { pb: 1.5 } }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", gap: 1.2, alignItems: "flex-start" }}>
            <Box sx={{
              width: 32, height: 32, borderRadius: "8px",
              background: enabled ? cardColor : "#e8eaf0",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, mt: 0.2, transition: "background 0.18s",
              "& svg": { color: enabled ? "#fff" : "#9fa8c0" },
            }}>
              {meta.icon}
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: "0.82rem", color: enabled ? TEXT_PRI : "#8a92b2", lineHeight: 1.3 }}>
                {meta.label}
              </Typography>
              <Typography sx={{ fontSize: "0.72rem", color: TEXT_SEC, mt: 0.3 }}>{meta.desc}</Typography>
            </Box>
          </Box>
          <Switch
            checked={enabled}
            onChange={onToggle}
            size="small"
            onClick={e => e.stopPropagation()}
            sx={{
              "& .MuiSwitch-switchBase.Mui-checked": { color: cardColor },
              "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { background: cardColor },
            }}
          />
        </Box>
      </CardContent>
    </Card>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function OrgSetup() {
  const [orgId, setOrgId] = useState(null);
  const [orgTypes, setOrgTypes] = useState([]);
  const [features, setFeatures] = useState(() => {
    const init = {};
    ALL_MODULES.forEach(m => { init[m.key] = false; });
    return init;
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState({ open: false, msg: "", severity: "success" });

  // Load config
  useEffect(() => {
    API.get("/OrgSetup")
      .then(({ data }) => {
        if (data?.length > 0) {
          const cfg = data[0];
          setOrgId(cfg.id);
          if (cfg.crm_mode) {
            const types = cfg.crm_mode.split(",").map(s => s.trim()).filter(Boolean);
            setOrgTypes(types);
            setAuthItem("orgType", cfg.crm_mode);
            window.dispatchEvent(new Event("orgTypeChanged"));
          }
          setFeatures(prev => {
            const updated = { ...prev };
            ALL_MODULES.forEach(m => {
              if (cfg[m.key] !== undefined) updated[m.key] = cfg[m.key] === "true";
            });
            return updated;
          });
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const toggleOrgType = (key) => {
    setOrgTypes(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const toggleFeature = (key) =>
    setFeatures(prev => ({ ...prev, [key]: !prev[key] }));

  // Modules visible = those allowed for at least one selected org type
  const visibleModules = ALL_MODULES.filter(m =>
    orgTypes.length === 0
      ? false
      : m.allowedOrgTypes.some(t => orgTypes.includes(t))
  );

  const handleSave = async () => {
    if (orgTypes.length === 0) {
      setSnack({ open: true, msg: "Please select at least one organisation type.", severity: "error" });
      return;
    }
    setSaving(true);
    const payload = { crm_mode: orgTypes.join(",") };
    ALL_MODULES.forEach(m => { payload[m.key] = String(features[m.key]); });
    try {
      if (orgId) {
        await API.put(`/OrgSetup/${orgId}`, payload);
      } else {
        const { data } = await API.post("/OrgSetup", payload);
        setOrgId(data.id);
      }
      setAuthItem("orgType", orgTypes.join(","));
      window.dispatchEvent(new Event("orgTypeChanged"));
      window.dispatchEvent(new Event("orgSetupChanged"));
      setSnack({ open: true, msg: "Organisation configuration saved!", severity: "success" });
    } catch {
      setSnack({ open: true, msg: "Save failed. Please try again.", severity: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
        <CircularProgress sx={{ color: PURPLE }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, maxWidth: 920, mx: "auto", background: BG, minHeight: "100vh" }}>

      {/* ── Gradient header ── */}
      <PageHeader onSave={handleSave} />

      {/* ── Org Type (checkboxes, no Hybrid) ── */}
      <SectionCard
        title="Organisation Type"
        subtitle="Select one or more types — modules available will update accordingly"
      >
        <Grid container spacing={1.5}>
          {ORG_TYPES.map(cfg => (
            <Grid item xs={12} sm={6} key={cfg.key}>
              <OrgTypeCard
                cfg={cfg}
                checked={orgTypes.includes(cfg.key)}
                onChange={() => toggleOrgType(cfg.key)}
              />
            </Grid>
          ))}
        </Grid>

        {/* Selected summary */}
        {orgTypes.length > 0 && (
          <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", gap: 1 }}>
            {orgTypes.map(t => {
              const cfg = ORG_TYPES.find(o => o.key === t);
              return cfg ? (
                <Chip
                  key={t}
                  label={cfg.label}
                  size="small"
                  sx={{ background: cfg.bg, color: cfg.color, fontWeight: 700, fontSize: "0.74rem", border: `1px solid ${cfg.border}` }}
                />
              ) : null;
            })}
          </Box>
        )}
      </SectionCard>

      {/* ── Feature Console — only shown when org type is selected ── */}
      {orgTypes.length > 0 && (
        <SectionCard
          title="Module Console"
          subtitle={`Modules available for your selected organisation type${orgTypes.length > 1 ? "s" : ""}`}
        >
          {visibleModules.length === 0 ? (
            <Typography sx={{ fontSize: "0.82rem", color: TEXT_SEC, fontStyle: "italic" }}>
              No modules available for the selected combination.
            </Typography>
          ) : (
            <Grid container spacing={1.5}>
              {visibleModules.map(meta => (
                <Grid item xs={12} sm={6} key={meta.key}>
                  <FeatureCard
                    meta={meta}
                    enabled={features[meta.key]}
                    onToggle={() => toggleFeature(meta.key)}
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </SectionCard>
      )}

      {orgTypes.length === 0 && (
        <Box sx={{
          border: `1.5px dashed ${BORDER}`, borderRadius: "12px",
          p: 4, textAlign: "center", mb: 2.5, background: SURFACE,
        }}>
          <SettingsIcon sx={{ fontSize: 36, color: "#c5cae9", mb: 1 }} />
          <Typography sx={{ fontSize: "0.88rem", color: TEXT_SEC }}>
            Select an organisation type above to see available modules.
          </Typography>
        </Box>
      )}

      {/* ── Active Summary ── */}
      <SectionCard title="Active Configuration">
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {orgTypes.length === 0 ? (
            <Typography sx={{ fontSize: "0.8rem", color: TEXT_SEC, fontStyle: "italic" }}>
              No organisation type selected
            </Typography>
          ) : (
            <>
              {orgTypes.map(t => {
                const cfg = ORG_TYPES.find(o => o.key === t);
                return cfg ? (
                  <Chip
                    key={t}
                    icon={<Box sx={{ "& svg": { fontSize: "14px !important", color: cfg.color } }}>{cfg.icon}</Box>}
                    label={`Type: ${cfg.label}`}
                    sx={{ background: cfg.bg, color: cfg.color, fontWeight: 700, fontSize: "0.78rem", border: `1px solid ${cfg.border}` }}
                  />
                ) : null;
              })}
              {visibleModules.filter(f => features[f.key]).map(f => (
                <Chip
                  key={f.key}
                  label={f.label}
                  size="small"
                  sx={{
                    background: f.key === "enable_hospital_management" ? "#F0FDFA" : PURPLE_LIGHT,
                    color: f.key === "enable_hospital_management" ? "#0F766E" : PURPLE,
                    fontWeight: 600, fontSize: "0.74rem",
                    border: `1px solid ${f.key === "enable_hospital_management" ? "#14B8A644" : PURPLE_MID + "44"}`,
                  }}
                />
              ))}
              {visibleModules.filter(f => features[f.key]).length === 0 && (
                <Typography sx={{ fontSize: "0.8rem", color: TEXT_SEC, fontStyle: "italic" }}>
                  No modules enabled
                </Typography>
              )}
            </>
          )}
        </Box>
      </SectionCard>

      {/* ── Footer Save ── */}
      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 1 }}>
        <Button
          variant="contained"
          startIcon={saving ? <CircularProgress size={15} color="inherit" /> : <SaveIcon sx={{ fontSize: 17 }} />}
          onClick={handleSave}
          disabled={saving}
          sx={{
            background: GRADIENT,
            borderRadius: "9px", px: 3, py: 1,
            fontWeight: 700, fontSize: "0.85rem",
            textTransform: "none",
            boxShadow: "0 3px 14px rgba(26,42,108,0.22)",
            "&:hover": {
              background: "linear-gradient(135deg, #151f5a 0%, #0d47a1 40%, #00838f 100%)",
              boxShadow: "0 5px 18px rgba(26,42,108,0.3)",
            },
            "&:disabled": { background: "#c5cae9", color: "#fff", boxShadow: "none" },
          }}
        >
          {saving ? "Saving…" : "Save Configuration"}
        </Button>
      </Box>

      {/* ── Toast ── */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={snack.severity} onClose={() => setSnack(s => ({ ...s, open: false }))} sx={{ borderRadius: "10px", fontWeight: 500 }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}