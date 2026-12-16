// ═══════════════════════════════════════════════════════════════
//  CRM DESIGN SYSTEM  —  Clean, Professional, Consistent
//  Fixed: Labels static (no float), full-width, 2-col grids,
//         uniform input heights, proper dropdowns, clean dialogs
// ═══════════════════════════════════════════════════════════════

export const CRM = {

  // ── TABLE ──────────────────────────────────────────────────────
  tableContainer: {
    borderRadius: "12px",
    overflow: "hidden",
    border: "1px solid #E2E8F0",
    background: "#fff",
    boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
  },
  tableHead: { background: "#F8FAFC" },
  tableHeadCell: {
    fontWeight: 700,
    fontSize: "11px",
    letterSpacing: "0.07em",
    textTransform: "uppercase",
    color: "#94A3B8",
    paddingTop: "13px",
    paddingBottom: "13px",
    borderBottom: "1px solid #E2E8F0",
    whiteSpace: "nowrap",
  },
  tableRow: {
    cursor: "default",
    transition: "background 0.12s",
    "&:hover": { background: "#F8FAFC" },
    "&:last-child td": { border: 0 },
  },
  tableCell: {
    fontSize: "13.5px",
    color: "#1E293B",
    paddingTop: "12px",
    paddingBottom: "12px",
    borderBottom: "1px solid #F1F5F9",
  },

  // ── DIALOG ─────────────────────────────────────────────────────
  dialog: {
    "& .MuiDialog-paper": {
      borderRadius: "16px",
      boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
      border: "1px solid #E2E8F0",
      maxHeight: "92vh",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    },
    zIndex: 1400,
  },
  dialogContent: {
    background: "#F8FAFC",
    px: 3,
    py: 2.5,
    overflowY: "auto",
    flex: 1,
  },
  dialogActions: {
    px: 3,
    py: 2,
    background: "#fff",
    borderTop: "1px solid #E2E8F0",
    gap: 1.5,
    flexShrink: 0,
  },

  // ── FIELD — uniform height, full-width, static label ───────────
  field: {
    width: "100%",
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
      background: "#fff",
      fontSize: "14px",
      color: "#1E293B",
      height: "44px",
      "& fieldset": {
        borderColor: "#CBD5E1",
        borderWidth: "1.5px",
      },
      "&:hover fieldset": { borderColor: "#94A3B8" },
      "&.Mui-focused fieldset": {
        borderColor: "#3B82F6",
        borderWidth: "2px",
      },
      "&.Mui-disabled": {
        background: "#F1F5F9",
        "& fieldset": { borderColor: "#E2E8F0" },
      },
    },
    "& .MuiInputBase-input": {
      padding: "10px 14px",
      fontSize: "14px",
      color: "#1E293B",
      "&::placeholder": { color: "#94A3B8", opacity: 1 },
    },
    "& .MuiInputBase-input.Mui-disabled": {
      color: "#64748B",
      WebkitTextFillColor: "#64748B",
    },
    "& .MuiSelect-select": {
      fontSize: "14px",
      display: "flex",
      alignItems: "center",
      padding: "0 14px !important",
      height: "44px !important",
      boxSizing: "border-box",
      lineHeight: "44px",
    },
    "& .MuiSelect-icon": { color: "#64748B", fontSize: "20px" },
    "& .MuiOutlinedInput-root.MuiInputBase-multiline": {
      height: "auto",
      padding: 0,
      "& textarea": { padding: "10px 14px" },
    },
  },

  // ── FIELD LABEL — always static above input, no floating ───────
  fieldLabel: {
    display: "block",
    fontSize: "11.5px",
    fontWeight: 700,
    color: "#475569",
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    marginBottom: "6px",
    lineHeight: 1.2,
  },

  // ── FORM GROUP (label + field) ──────────────────────────────────
  formGroup: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
  },

  // ── SELECT MENU — proper width, clean items ─────────────────────
  menuProps: {
    PaperProps: {
      elevation: 8,
      sx: {
        borderRadius: "12px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        border: "1px solid #E2E8F0",
        mt: 0.5,
        maxHeight: 240,
        "& .MuiMenuItem-root": {
          fontSize: "13.5px",
          fontWeight: 400,
          color: "#1E293B",
          px: 2,
          py: 1,
          mx: 0.5,
          my: 0.15,
          borderRadius: "8px",
          minHeight: "40px",
          "&:hover": { background: "#EFF6FF", color: "#2563EB" },
          "&.Mui-selected": {
            background: "#DBEAFE",
            color: "#1D4ED8",
            fontWeight: 600,
            "&:hover": { background: "#BFDBFE" },
          },
        },
      },
    },
    MenuListProps: { sx: { p: 0.5 } },
  },

  // ── AUTOCOMPLETE POPPER ─────────────────────────────────────────
  acPaperSx: {
    borderRadius: "12px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
    border: "1px solid #E2E8F0",
    mt: 0.5,
    "& .MuiAutocomplete-listbox": {
      p: 0.5,
      "& .MuiAutocomplete-option": {
        fontSize: "13.5px",
        px: 2,
        py: 1,
        borderRadius: "8px",
        minHeight: "40px",
        "&:hover": { background: "#EFF6FF", color: "#2563EB" },
        '&[aria-selected="true"]': {
          background: "#DBEAFE",
          color: "#1D4ED8",
          fontWeight: 600,
        },
      },
    },
  },
  acPopperProps: { style: { zIndex: 9999 } },

  // ── SECTION HEAD (inside dialogs) ───────────────────────────────
  sectionLabel: {
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#3B82F6",
    mb: 0.5,
    mt: 0.5,
  },
  sectionDivider: { mb: 2, borderColor: "#E2E8F0" },

  // ── BUTTONS ────────────────────────────────────────────────────
  btnPrimary: {
    borderRadius: "10px",
    px: 3,
    py: 1.1,
    fontWeight: 600,
    fontSize: "14px",
    textTransform: "none",
    background: "linear-gradient(135deg, #3B82F6, #2563EB)",
    color: "#fff",
    boxShadow: "0 2px 8px rgba(37,99,235,0.30)",
    "&:hover": {
      background: "linear-gradient(135deg, #2563EB, #1D4ED8)",
      boxShadow: "0 4px 14px rgba(37,99,235,0.40)",
    },
  },
  btnSecondary: {
    borderRadius: "10px",
    px: 3,
    py: 1.1,
    fontWeight: 500,
    fontSize: "14px",
    textTransform: "none",
    color: "#475569",
    border: "1.5px solid #CBD5E1",
    background: "#fff",
    "&:hover": {
      background: "#F8FAFC",
      borderColor: "#94A3B8",
    },
  },
  btnAdd: {
    borderRadius: "10px",
    px: 2.5,
    py: 0.85,
    fontWeight: 600,
    fontSize: "14px",
    textTransform: "none",
    background: "rgba(255,255,255,0.95)",
    color: "#1E293B",
    boxShadow: "0 1px 4px rgba(0,0,0,0.14)",
    "&:hover": {
      background: "#fff",
      boxShadow: "0 2px 10px rgba(0,0,0,0.18)",
    },
  },

  // ── PAGE HEADER ─────────────────────────────────────────────────
  pageHeader: (gradient) => ({
    borderRadius: "12px",
    p: 2,
    mb: 2.5,
    background: gradient || "#2563EB",
    color: "#fff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 4px 16px rgba(37,99,235,0.18)",
  }),

  // ── SEARCH BAR ──────────────────────────────────────────────────
  searchBar: {
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
      background: "#fff",
      fontSize: "14px",
      height: "40px",
      "& fieldset": { borderColor: "#CBD5E1", borderWidth: "1.5px" },
      "&:hover fieldset": { borderColor: "#94A3B8" },
      "&.Mui-focused fieldset": { borderColor: "#3B82F6", borderWidth: "2px" },
    },
  },

  // ── ACTION BUTTONS ──────────────────────────────────────────────
  editBtn: {
    color: "#2563EB",
    background: "#EFF6FF",
    borderRadius: "8px",
    p: 0.75,
    mr: 0.5,
    "&:hover": { background: "#DBEAFE" },
  },
  deleteBtn: {
    color: "#EF4444",
    background: "#FEF2F2",
    borderRadius: "8px",
    p: 0.75,
    "&:hover": { background: "#FEE2E2" },
  },

  // ── KPI CARD ────────────────────────────────────────────────────
  kpiCard: (gradient) => ({
    borderRadius: "12px",
    p: 2.5,
    background: gradient,
    color: "#fff",
    boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
    position: "relative",
    overflow: "hidden",
    "&::after": {
      content: '""',
      position: "absolute",
      right: -16,
      top: -16,
      width: 90,
      height: 90,
      borderRadius: "50%",
      background: "rgba(255,255,255,0.08)",
    },
  }),
};

export default CRM;

// ── ALIASES (backward compat) ────────────────────────────────────
CRM.btnP        = CRM.btnPrimary;
CRM.btnS        = CRM.btnSecondary;
CRM.dlg         = CRM.dialog;
CRM.dlgContent  = CRM.dialogContent;
CRM.dlgBody     = CRM.dialogContent;
CRM.dlgActions  = CRM.dialogActions;
CRM.dlgFoot     = CRM.dialogActions;
CRM.sec         = CRM.sectionLabel;
CRM.secLine     = CRM.sectionDivider;
CRM.hdr         = CRM.pageHeader;
CRM.kpi         = CRM.kpiCard;
CRM.tbl         = CRM.tableContainer;
CRM.tblHead     = CRM.tableHead;
CRM.tblHeadCell = CRM.tableHeadCell;
CRM.tblRow      = CRM.tableRow;
CRM.tblCell     = CRM.tableCell;
CRM.delBtn      = CRM.deleteBtn;
