import React, { useEffect, useState, useCallback } from "react";
import * as XLSX from "xlsx";
import api from "../../api/api";
import LocationDropdown from "../servicemanagement/components/LocationDropdown";
import CalendarExceptionTab from "./CalendarExceptionTab";
import timezoneService from "../../timezone/services/timezoneService";
import {
  loadPreferenceFromStorage,
  resolvePreference,
  prefChangedEventName,
} from "../../timezone/utils/timezoneUtils";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  body, #root { font-family:'DM Sans',sans-serif; background:#EEF2F7; min-height:100vh; color:#0F172A; }
  .cr-app { padding:24px 28px; width:100%; max-width:100%; box-sizing:border-box; }

  .cr-header { background:linear-gradient(135deg,#0369A1 0%,#0891B2 55%,#059669 100%); border-radius:16px; padding:22px 28px; display:flex; align-items:center; justify-content:space-between; margin-bottom:22px; box-shadow:0 8px 32px rgba(8,145,178,0.28); position:relative; overflow:hidden; }
  .cr-header::before { content:''; position:absolute; top:-60px; right:-60px; width:200px; height:200px; border-radius:50%; background:rgba(255,255,255,0.06); }
  .hdr-left { display:flex; align-items:center; gap:14px; position:relative; z-index:1; }
  .hdr-icon { width:46px; height:46px; background:rgba(255,255,255,0.16); border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:22px; border:1px solid rgba(255,255,255,0.24); }
  .hdr-title { font-size:20px; font-weight:800; color:#fff; }
  .hdr-sub   { font-size:12px; color:rgba(255,255,255,0.68); margin-top:3px; }

  .two-col { display:grid; grid-template-columns:1fr 1fr; gap:18px; }
  .main-card { background:#fff; border-radius:16px; border:1px solid #E2E8F0; box-shadow:0 2px 8px rgba(0,0,0,0.05); overflow:hidden; }
  .card-hdr { padding:14px 20px; border-bottom:1px solid #F1F5F9; display:flex; align-items:center; justify-content:space-between; }
  .card-hdr-title { font-size:14px; font-weight:700; color:#0F172A; display:flex; align-items:center; gap:8px; }

  .list-body { padding:14px 20px; display:flex; flex-direction:column; gap:10px; min-height:80px; }
  .list-item { background:#F8FAFC; border:1px solid #E2E8F0; border-radius:10px; padding:12px 14px; display:flex; flex-direction:column; gap:0; transition:background 0.6s, border-color 0.6s, transform 0.3s; }
  .list-item.new-highlight { background:#F0FDF4; border-color:#86EFAC; animation:fadeSlideIn 0.35s ease; }
  @keyframes fadeSlideIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
  .list-item-row { display:flex; align-items:center; justify-content:space-between; }
  .list-item-left { flex:1; }
  .list-item-name { font-size:13px; font-weight:600; color:#0F172A; }
  .list-item-meta { font-size:11px; color:#94A3B8; margin-top:3px; }
  .list-item-btns { display:flex; gap:6px; }
  .icon-btn { background:none; border:none; cursor:pointer; padding:5px; border-radius:6px; display:flex; align-items:center; transition:all 0.12s; color:#94A3B8; }
  .icon-btn.del:hover { background:#FEF2F2; color:#DC2626; }

  .badge { display:inline-flex; align-items:center; font-size:10.5px; font-weight:700; padding:3px 9px; border-radius:6px; white-space:nowrap; }
  .empty-state { text-align:center; padding:32px 20px; color:#94A3B8; font-size:13px; }
  .empty-icon { font-size:32px; margin-bottom:8px; }

  .check-box { background:#F0FDF4; border:1px solid #BBF7D0; border-radius:12px; padding:14px 18px; display:flex; align-items:center; justify-content:space-between; margin-top:18px; }
  .check-label { font-size:13px; font-weight:600; color:#15803D; }
  .check-select { margin-right:10px; }
  .check-result { font-size:13px; font-weight:700; }
  .check-result.allowed  { color:#059669; }
  .check-result.blocked  { color:#DC2626; }

  .cp-toast { position:fixed; bottom:24px; right:24px; z-index:3000; padding:12px 18px; border-radius:10px; font-size:13px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,0.15); display:flex; align-items:center; gap:8px; animation:toastIn 0.2s ease; }
  .toast-success { background:#059669; color:#fff; }
  .toast-warning { background:#D97706; color:#fff; }
  .toast-error   { background:#DC2626; color:#fff; }
  @keyframes toastIn { from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)} }

  /* ── Generic Modal ── */
  .modal-overlay { position:fixed; top:64px; left:0; right:0; bottom:0; background:rgba(15,23,42,0.48); display:flex; align-items:center; justify-content:center; z-index:1000; backdrop-filter:blur(3px); padding:20px; }
  .modal-box { background:#fff; border-radius:16px; width:100%; max-width:480px; max-height:calc(100vh - 64px - 40px); box-shadow:0 24px 60px rgba(0,0,0,0.20); overflow:hidden; animation:modalIn 0.18s ease; display:flex; flex-direction:column; }
  @keyframes modalIn { from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)} }
  .modal-hdr { padding:18px 24px; flex-shrink:0; display:flex; align-items:center; justify-content:space-between; background:linear-gradient(135deg,#0369A1 0%,#0891B2 100%); }
  .modal-hdr-title { font-size:15px; font-weight:700; color:#fff; }
  .modal-close { background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.70); display:flex; padding:5px; border-radius:7px; transition:all 0.12s; }
  .modal-close:hover { background:rgba(255,255,255,0.14); color:#fff; }
  .modal-body { padding:20px 24px; overflow-y:auto; background:#F8FAFC; flex:1; }
  .modal-footer { padding:14px 24px; border-top:1px solid #E2E8F0; display:flex; justify-content:flex-end; gap:10px; background:#fff; flex-shrink:0; }

  /* ── Delete Confirm Modal ── */
  .del-modal-overlay { position:fixed; inset:0; background:rgba(15,23,42,0.52); display:flex; align-items:center; justify-content:center; z-index:2000; backdrop-filter:blur(4px); padding:20px; animation:fadeOverlay 0.18s ease; }
  @keyframes fadeOverlay { from{opacity:0} to{opacity:1} }
  .del-modal-box { background:#fff; border-radius:20px; width:100%; max-width:400px; box-shadow:0 32px 80px rgba(0,0,0,0.22); animation:modalIn 0.2s ease; display:flex; flex-direction:column; align-items:center; padding:32px 28px 28px; text-align:center; }
  .del-modal-icon-wrap { width:68px; height:68px; border-radius:50%; background:#FEF2F2; display:flex; align-items:center; justify-content:center; margin-bottom:18px; }
  .del-modal-icon-wrap svg { color:#DC2626; }
  .del-modal-title { font-size:18px; font-weight:800; color:#0F172A; margin-bottom:10px; }
  .del-modal-desc { font-size:13px; color:#64748B; line-height:1.6; margin-bottom:26px; }
  .del-modal-desc strong { color:#0F172A; font-weight:700; }
  .del-modal-actions { display:flex; gap:12px; width:100%; }
  .del-modal-actions .btn-cancel { flex:1; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:600; padding:11px 0; border-radius:10px; border:1.5px solid #E2E8F0; background:#fff; color:#475569; cursor:pointer; transition:all 0.15s; }
  .del-modal-actions .btn-cancel:hover { background:#F8FAFC; border-color:#94A3B8; }
  .del-modal-actions .btn-delete { flex:1; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:700; padding:11px 0; border-radius:10px; border:none; background:linear-gradient(135deg,#DC2626,#B91C1C); color:#fff; cursor:pointer; transition:all 0.15s; box-shadow:0 4px 14px rgba(220,38,38,0.30); }
  .del-modal-actions .btn-delete:hover { background:linear-gradient(135deg,#B91C1C,#991B1B); box-shadow:0 6px 18px rgba(220,38,38,0.38); transform:translateY(-1px); }

  .form-group { display:flex; flex-direction:column; gap:5px; margin-bottom:12px; min-width:0; }
  .form-label { font-size:10.5px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; }
  .form-input, .form-select { font-family:'DM Sans',sans-serif; font-size:13px; color:#0F172A; background:#fff; border:1.5px solid #E2E8F0; border-radius:9px; padding:9px 13px; width:100%; outline:none; transition:border 0.15s; }
  .form-input:focus, .form-select:focus { border-color:#0891B2; box-shadow:0 0 0 3px rgba(8,145,178,0.10); }
  select.form-select { appearance:none; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 10px center; padding-right:30px; }
  .form-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }

  .btn-primary { color:#fff; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:600; padding:9px 18px; border-radius:8px; border:none; cursor:pointer; display:flex; align-items:center; gap:6px; transition:all 0.15s; }
  .btn-primary:hover:not(:disabled) { filter:brightness(0.90); }
  .btn-primary:disabled { opacity:0.6; cursor:not-allowed; }
  .btn-teal { background:linear-gradient(135deg,#0891B2,#059669); }
  .btn-sm { padding:6px 13px; font-size:12px; }
  .btn-outline { background:#fff; color:#475569; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; padding:8px 16px; border-radius:8px; border:1.5px solid #CBD5E1; cursor:pointer; transition:all 0.15s; }
  .btn-outline:hover { border-color:#94A3B8; background:#F8FAFC; }

  .btn-spinner { width:13px; height:13px; border:2px solid rgba(255,255,255,0.35); border-top-color:#fff; border-radius:50%; animation:spin 0.55s linear infinite; display:inline-block; }
  @keyframes spin { to{transform:rotate(360deg)} }

  @media(max-width:700px) { .two-col{grid-template-columns:1fr;} .form-grid-2{grid-template-columns:1fr;} }
`;

const IcoX     = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IcoTrash = <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>;
const IcoTrashLg = (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6M14 11v6"/>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);

const extractZoneId = (val) => {
  if (!val || typeof val !== "string") return "";
  const idx = val.indexOf(" (");
  return (idx > 0 ? val.substring(0, idx) : val).trim();
};

const getInitialGlobalTimezone = () =>
  resolvePreference(null, loadPreferenceFromStorage()).timezone;

const emptyHoliday = (tz = getInitialGlobalTimezone()) => ({
  name: "",
  holidayType: "PUBLIC",
  companyId: "",
  companyName: "",
  calendarId: "",
  calendarName: "",
  calendarYear: new Date().getFullYear(),
  holidayDate: "",
  startDate: "",
  endDate: "",
  dayDurationType: "FULL_DAY",
  halfDaySession: "MORNING",
  country: "India",
  state: "",
  city: "",
  locationId: "",
  applicableLocation: "ALL",
  branch: "",
  department: "",
  resolvedTimezone: tz,
  recurrence: "NONE",
  effectiveStatus: "EFFECTIVE",
  status: "ACTIVE",
  description: "",
});
const emptyRule = (tz = getInitialGlobalTimezone()) => ({
  ruleName: "",
  channel: "ALL",
  allowedStartTime: "06:00",
  allowedEndTime: "20:00",
  allowedDays: "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY",
  restrictedDays: "SUNDAY,SATURDAY",
  timezoneSource: "GLOBAL",
  defaultTimezone: tz,
  holidayBehaviour: "BLOCK",
  effectiveFrom: "",
  effectiveTo: "",
  active: true,
});

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return <div className={`cp-toast toast-${type}`}>{type === "success" ? "✓" : "✕"} {msg}</div>;
}

// ── Delete Confirm Modal ──────────────────────────────────────────────────────
function DeleteConfirmModal({ title, description, onConfirm, onCancel }) {
  return (
    <div className="del-modal-overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="del-modal-box">
        <div className="del-modal-icon-wrap">
          {IcoTrashLg}
        </div>
        <div className="del-modal-title">{title}</div>
        <div className="del-modal-desc">{description}</div>
        <div className="del-modal-actions">
          <button className="btn-cancel" onClick={onCancel}>Cancel</button>
          <button className="btn-delete" onClick={onConfirm}>Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function CalendarRules() {
  const [mainTab, setMainTab] = useState("holidays"); // holidays | locations | exceptions | rules
  const [globalTimezone, setGlobalTimezone] = useState(getInitialGlobalTimezone);
  const [serviceLocations, setServiceLocations] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [locExceptions, setLocExceptions] = useState([]);
  const [engExceptions, setEngExceptions] = useState([]);
  const [excStats, setExcStats] = useState({});
  const [holidaySearch, setHolidaySearch] = useState("");
  const [holidayTypeFilter, setHolidayTypeFilter] = useState("ALL");
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [checkCompanyId, setCheckCompanyId] = useState("");
  const [checkLocationId, setCheckLocationId] = useState("");
  const [checkDateTime, setCheckDateTime] = useState("");
  const [holidays,    setHolidays]    = useState([]);
  const [rules,       setRules]       = useState([]);
  const [hForm,       setHForm]       = useState(() => emptyHoliday());
  const [editingHolidayId, setEditingHolidayId] = useState(null);
  const [rForm,       setRForm]       = useState(() => emptyRule());
  const [hOpen,       setHOpen]       = useState(false);
  const [rOpen,       setROpen]       = useState(false);
  const [checkCh,     setCheckCh]     = useState("EMAIL");
  const [checkTz,     setCheckTz]     = useState(getInitialGlobalTimezone);
  const [checkRes,    setCheckRes]    = useState(null);
  const [toast,       setToast]       = useState(null);

  const [isSavingH,   setIsSavingH]   = useState(false);
  const [isSavingR,   setIsSavingR]   = useState(false);

  const [newHolidayId, setNewHolidayId] = useState(null);
  const [newRuleId,    setNewRuleId]    = useState(null);

  // Delete confirm modal state — stores { id, name, type: 'holiday'|'rule'|'sm-cal'|'sm-entry' } or null
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Location Holiday Calendars (Service Management & Retainership)
  const [locCalendars, setLocCalendars] = useState([]);
  const [zones, setZones] = useState([]);
  const [calModalOpen, setCalModalOpen] = useState(false);
  const [editingCal, setEditingCal] = useState(null);
  const [calForm, setCalForm] = useState({
    calendarName: "",
    calendarYear: new Date().getFullYear(),
    country: "India",
    state: "",
    city: "",
    zone: "",
    status: "ACTIVE",
    description: ""
  });
  const [activeCalendar, setActiveCalendar] = useState(null);
  const [entryForm, setEntryForm] = useState({
    holidayName: "",
    holidayDate: "",
    holidayType: "Public",
    paidHoliday: true,
    workingDayOverride: false,
    description: ""
  });
  const [savingCal, setSavingCal] = useState(false);
  const [savingEntry, setSavingEntry] = useState(false);

  const notify = (msg, type = "success") => setToast({ msg, type, key: Date.now() });

  const resolveTzForLocation = useCallback((locId, baseTz = globalTimezone) => {
    if (!locId) return { timezone: baseTz, source: "GLOBAL" };
    const loc = serviceLocations.find(l => String(l.id) === String(locId));
    const locTz = extractZoneId(loc?.timeZone);
    if (locTz) return { timezone: locTz, source: "LOCATION" };
    return { timezone: baseTz, source: "GLOBAL" };
  }, [globalTimezone, serviceLocations]);

  const load = useCallback(async () => {
    try {
      const [h, r, lc, zn, tzPref, locs, comps, engs, le, ee, es] = await Promise.all([
        api.get("/calendar/holidays"),
        api.get("/calendar/rules"),
        api.get("/sm/holiday-calendars").catch(() => ({ data: [] })),
        api.get("/api/inventory/zones/all").catch(() => api.get("/inventory/zones")).catch(() => ({ data: [] })),
        timezoneService.getPreferences().catch(() => null),
        api.get("/sm/locations").catch(() => ({ data: [] })),
        api.get("/Company").catch(() => ({ data: [] })),
        api.get("/sm/engineers").catch(() => ({ data: [] })),
        api.get("/calendar/exceptions/location").catch(() => ({ data: [] })),
        api.get("/calendar/exceptions/engineer").catch(() => ({ data: [] })),
        api.get("/calendar/exceptions/stats").catch(() => ({ data: {} })),
      ]);
      const resolvedPref = resolvePreference(tzPref, loadPreferenceFromStorage());
      if (resolvedPref?.timezone) {
        setGlobalTimezone(resolvedPref.timezone);
        setCheckTz(prev => prev || resolvedPref.timezone);
      }
      setHolidays(h.data || []);
      setRules(r.data || []);
      const cals = Array.isArray(lc.data) ? lc.data : [];
      setLocCalendars(cals);
      const zoneList = Array.isArray(zn?.data) ? zn.data : (zn?.data?.content || zn?.data?.data || []);
      setZones(zoneList);
      const locList = Array.isArray(locs?.data) ? locs.data : (locs?.data?.content || []);
      setServiceLocations(locList);
      setCompanies(Array.isArray(comps?.data) ? comps.data : []);
      setEngineers(Array.isArray(engs?.data) ? engs.data : []);
      setLocExceptions(Array.isArray(le?.data) ? le.data : []);
      setEngExceptions(Array.isArray(ee?.data) ? ee.data : []);
      setExcStats(es?.data || {});
      if (activeCalendar) {
        const updated = cals.find(c => c.id === activeCalendar.id);
        if (updated) setActiveCalendar(updated);
      }
    } catch {
      setHolidays([]); setRules([]);
    }
  }, [activeCalendar?.id]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const evt = prefChangedEventName();
    const onPrefChange = () => {
      const updated = resolvePreference(null, loadPreferenceFromStorage()).timezone;
      setGlobalTimezone(updated);
      setCheckTz(updated);
    };
    window.addEventListener(evt, onPrefChange);
    return () => window.removeEventListener(evt, onPrefChange);
  }, []);

  // ── Holiday save ───────────────────────────────────────────────────────────
  const saveHoliday = async () => {
    if (isSavingH) return;
    const start = hForm.startDate || hForm.holidayDate;
    const end = hForm.endDate || start;
    if (!hForm.name?.trim() || !start) {
      notify("Holiday Name and Start Date are required", "error"); return;
    }
    if (end < start) {
      notify("End Date cannot be before Start Date", "error"); return;
    }
    setIsSavingH(true);
    try {
      const payload = {
        ...hForm,
        holidayDate: start,
        startDate: start,
        endDate: end,
        companyId: hForm.companyId ? Number(hForm.companyId) : null,
        calendarId: hForm.calendarId ? Number(hForm.calendarId) : null,
        calendarYear: hForm.calendarYear ? Number(hForm.calendarYear) : new Date(start).getFullYear(),
        locationId: hForm.locationId ? Number(hForm.locationId) : null,
      };
      const res = editingHolidayId
        ? await api.put(`/calendar/holidays/${editingHolidayId}`, payload)
        : await api.post("/calendar/holidays", payload);
      const savedId = res?.data?.id ?? null;
      notify(editingHolidayId ? "Holiday updated" : "Holiday saved");
      setHOpen(false);
      setEditingHolidayId(null);
      setHForm(emptyHoliday(globalTimezone));
      await load();
      if (savedId) {
        setNewHolidayId(savedId);
        setTimeout(() => setNewHolidayId(null), 1400);
      }
    } catch (e) {
      notify(e?.response?.data?.message || e?.response?.data || "Failed to save holiday", "error");
    } finally {
      setIsSavingH(false);
    }
  };

  const exportHolidaysExcel = () => {
    const rows = holidays.map(h => ({
      "Holiday Code": h.holidayCode || "",
      "Holiday Name": h.name || "",
      "Holiday Type": h.holidayType || "PUBLIC",
      "Company": h.companyName || "",
      "Calendar Name": h.calendarName || "",
      "Calendar Year": h.calendarYear || "",
      "Start Date": h.startDate || h.holidayDate || "",
      "End Date": h.endDate || h.startDate || h.holidayDate || "",
      "Duration": h.dayDurationType || "FULL_DAY",
      "Location": h.applicableLocation || "ALL",
      "Resolved Timezone": h.resolvedTimezone || globalTimezone,
      "Recurrence": h.recurrence || "NONE",
      "Status": h.status || "ACTIVE",
      "Description": h.description || "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Holidays");
    XLSX.writeFile(wb, `Holiday_Calendar_${new Date().toISOString().slice(0, 10)}.xlsx`);
    notify("Exported holidays to Excel");
  };

  const importHolidaysExcel = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf);
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws);
      const mapped = rows.map(r => ({
        name: r["Holiday Name"] || r.name || "",
        holidayType: r["Holiday Type"] || r.holidayType || "PUBLIC",
        startDate: r["Start Date"] || r.startDate || r["Date"] || "",
        endDate: r["End Date"] || r.endDate || r["Start Date"] || "",
        holidayDate: r["Start Date"] || r.startDate || r["Date"] || "",
        companyName: r["Company"] || "",
        calendarName: r["Calendar Name"] || "",
        applicableLocation: r["Location"] || "ALL",
        recurrence: r["Recurrence"] || "NONE",
        status: r["Status"] || "ACTIVE",
        description: r["Description"] || "",
      })).filter(x => x.name && x.startDate);
      if (mapped.length === 0) {
        notify("No valid holiday rows found in Excel.", "error");
        return;
      }
      await api.post("/calendar/holidays/import", mapped);
      notify(`Imported ${mapped.length} holiday(s)`);
      load();
    } catch (err) {
      notify(err?.response?.data?.message || "Failed to import Excel holidays", "error");
    } finally {
      e.target.value = "";
    }
  };

  // ── Rule save ──────────────────────────────────────────────────────────────
  const saveRule = async () => {
    if (isSavingR) return;
    if (!rForm.channel) { notify("Channel is required", "error"); return; }
    setIsSavingR(true);
    try {
      const payload = {
        ...rForm,
        defaultTimezone: rForm.defaultTimezone?.trim() || globalTimezone,
        effectiveFrom: rForm.effectiveFrom || null,
        effectiveTo: rForm.effectiveTo || null,
      };
      const res = editingRuleId
        ? await api.put(`/calendar/rules/${editingRuleId}`, payload)
        : await api.post("/calendar/rules", payload);
      const savedId = res?.data?.id ?? null;
      notify(editingRuleId ? "Sending rule updated" : "Sending rule saved");
      setROpen(false);
      setEditingRuleId(null);
      setRForm(emptyRule(globalTimezone));
      await load();
      if (savedId) {
        setNewRuleId(savedId);
        setTimeout(() => setNewRuleId(null), 1400);
      }
    } catch {
      notify("Failed to save rule", "error");
    } finally {
      setIsSavingR(false);
    }
  };

  // ── Confirm delete handler (called from modal) ─────────────────────────────
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === "holiday") {
        await api.delete(`/calendar/holidays/${deleteTarget.id}`);
        notify("Holiday deleted", "warning");
      } else if (deleteTarget.type === "sm-cal") {
        await api.delete(`/sm/holiday-calendars/${deleteTarget.id}`);
        if (activeCalendar?.id === deleteTarget.id) setActiveCalendar(null);
        notify("Location Holiday Calendar deleted", "warning");
      } else if (deleteTarget.type === "sm-entry") {
        await api.delete(`/sm/holiday-calendars/entries/${deleteTarget.id}`);
        notify("Holiday entry deleted", "warning");
      } else {
        await api.delete(`/calendar/rules/${deleteTarget.id}`);
        notify("Rule deleted", "warning");
      }
      setDeleteTarget(null);
      load();
    } catch {
      notify("Failed to delete", "error");
      setDeleteTarget(null);
    }
  };

  const checkSend = async () => {
    try {
      const params = new URLSearchParams({ channel: checkCh });
      if (checkCompanyId) params.set("companyId", checkCompanyId);
      if (checkLocationId) params.set("locationId", checkLocationId);
      if (checkTz) params.set("timezone", checkTz);
      if (checkDateTime) params.set("testDateTime", checkDateTime);
      const r = await api.get(`/calendar/check-send?${params.toString()}`);
      setCheckRes(r.data);
    } catch {
      notify("Check failed", "error");
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="cr-app">

        {/* ── Header ── */}
        <div className="cr-header">
          <div className="hdr-left">
            <div className="hdr-icon">📅</div>
            <div>
              <div className="hdr-title">Calendar, Holiday &amp; Exception Management</div>
              <div className="hdr-sub">Centralized Holiday Calendars, Location Calendars, Exception Management &amp; Channel Sending Rules</div>
            </div>
          </div>
        </div>

        {/* ── 4 Main Section Tabs ── */}
        <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap" }}>
          {[
            { id: "holidays", label: `1. Holiday Calendar (${holidays.length})` },
            { id: "locations", label: `2. Location Calendars (${locCalendars.length})` },
            { id: "exceptions", label: `3. Exception Management (${(locExceptions.length || 0) + (engExceptions.length || 0)})` },
            { id: "rules", label: `4. Sending Rules (${rules.length})` },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMainTab(t.id)}
              style={{
                padding: "9px 18px",
                borderRadius: 10,
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                border: mainTab === t.id ? "none" : "1.5px solid #CBD5E1",
                background: mainTab === t.id ? "linear-gradient(135deg,#0369A1,#0891B2)" : "#fff",
                color: mainTab === t.id ? "#fff" : "#334155",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {mainTab === "exceptions" && (
          <CalendarExceptionTab
            locExceptions={locExceptions}
            engExceptions={engExceptions}
            excStats={excStats}
            companies={companies}
            serviceLocations={serviceLocations}
            engineers={engineers}
            onReload={load}
            notify={notify}
          />
        )}

        {(mainTab === "holidays" || mainTab === "rules") && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 18 }}>

          {mainTab === "holidays" && (
          /* ── Holiday List ── */
          <div className="main-card">
            <div className="card-hdr" style={{ flexWrap: "wrap", gap: 10 }}>
              <div className="card-hdr-title">
                🗓️ Holiday Calendar
                <span className="badge" style={{ background: "#E0F2FE", color: "#0891B2", marginLeft: 4 }}>{holidays.length}</span>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <input
                  className="form-input"
                  style={{ width: 200, padding: "6px 10px" }}
                  placeholder="Search holidays..."
                  value={holidaySearch}
                  onChange={e => setHolidaySearch(e.target.value)}
                />
                <select
                  className="form-select"
                  style={{ width: 140, padding: "6px 10px" }}
                  value={holidayTypeFilter}
                  onChange={e => setHolidayTypeFilter(e.target.value)}
                >
                  <option value="ALL">All Types</option>
                  <option value="NATIONAL">National</option>
                  <option value="PUBLIC">Public</option>
                  <option value="REGIONAL">Regional</option>
                  <option value="COMPANY">Company</option>
                  <option value="OPTIONAL">Optional</option>
                </select>
                <button type="button" className="btn-outline btn-sm" onClick={exportHolidaysExcel}>Export Excel</button>
                <label className="btn-outline btn-sm" style={{ cursor: "pointer", display: "inline-flex", alignItems: "center" }}>
                  Import Excel
                  <input type="file" accept=".xlsx,.xls,.csv" hidden onChange={importHolidaysExcel} />
                </label>
                <button
                  className="btn-primary btn-teal btn-sm"
                  onClick={() => {
                    setEditingHolidayId(null);
                    setHForm(emptyHoliday(globalTimezone));
                    setHOpen(true);
                  }}
                >
                  + Add Holiday
                </button>
              </div>
            </div>
            <div style={{ overflowX: "auto" }}>
              {(() => {
                const filteredH = holidays.filter(h => {
                  if (holidayTypeFilter !== "ALL" && (h.holidayType || "").toUpperCase() !== holidayTypeFilter) return false;
                  if (holidaySearch.trim()) {
                    const q = holidaySearch.trim().toLowerCase();
                    return `${h.holidayCode || ""} ${h.name || ""} ${h.companyName || ""} ${h.calendarName || ""} ${h.applicableLocation || ""}`.toLowerCase().includes(q);
                  }
                  return true;
                });
                return (
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                    <thead>
                      <tr style={{ background: "#F8FAFC", borderBottom: "1px solid #E8EDF5" }}>
                        {["Code", "Holiday Name", "Type", "Company & Calendar", "Date Range", "Duration", "Location", "Timezone", "Status", "Actions"].map(col => (
                          <th key={col} style={{ padding: "11px 14px", fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredH.length === 0 ? (
                        <tr>
                          <td colSpan="10" style={{ padding: "48px 20px", textAlign: "center", color: "#94A3B8" }}>
                            <div style={{ fontSize: 32, marginBottom: 8 }}>🗓️</div>
                            <div style={{ fontWeight: 700, color: "#475569", marginBottom: 4 }}>No holidays configured</div>
                            <div style={{ fontSize: 12.5 }}>Click &ldquo;+ Add Holiday&rdquo; or import from Excel to get started.</div>
                          </td>
                        </tr>
                      ) : (
                        filteredH.map(h => {
                          const sDate = h.startDate || h.holidayDate;
                          const eDate = h.endDate || sDate;
                          const dateLabel = (sDate && eDate && eDate !== sDate) ? `${sDate} → ${eDate}` : sDate;
                          return (
                            <tr key={h.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                              <td style={{ padding: "12px 14px", fontFamily: "monospace", fontWeight: 700, color: "#0369A1", fontSize: 12 }}>{h.holidayCode || `HOL-${h.id}`}</td>
                              <td style={{ padding: "12px 14px" }}>
                                <div style={{ fontWeight: 700, color: "#0F172A", fontSize: 13 }}>{h.name}</div>
                                {h.description && <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 2 }}>{h.description}</div>}
                              </td>
                              <td style={{ padding: "12px 14px" }}>
                                <span className="badge" style={{ background: "#E0F2FE", color: "#0369A1" }}>{h.holidayType || "PUBLIC"}</span>
                              </td>
                              <td style={{ padding: "12px 14px", fontSize: 12.5 }}>
                                <div style={{ fontWeight: 600, color: "#1E293B" }}>{h.companyName || "All Companies"}</div>
                                {h.calendarName && <div style={{ fontSize: 11, color: "#64748B" }}>{h.calendarName}</div>}
                              </td>
                              <td style={{ padding: "12px 14px", fontFamily: "monospace", fontSize: 12, color: "#334155" }}>{dateLabel}</td>
                              <td style={{ padding: "12px 14px", fontSize: 12 }}>
                                {h.dayDurationType === "HALF_DAY" ? `Half Day (${h.halfDaySession || "MORNING"})` : "Full Day"}
                              </td>
                              <td style={{ padding: "12px 14px", fontSize: 12.5, color: "#334155" }}>{h.applicableLocation || "ALL"}</td>
                              <td style={{ padding: "12px 14px" }}>
                                <span className="badge" style={{ background: "#F1F5F9", color: "#475569" }}>{h.resolvedTimezone || globalTimezone}</span>
                              </td>
                              <td style={{ padding: "12px 14px" }}>
                                <span className="badge" style={{ background: (h.status || "ACTIVE") === "ACTIVE" ? "#DCFCE7" : "#FEE2E2", color: (h.status || "ACTIVE") === "ACTIVE" ? "#15803D" : "#B91C1C" }}>
                                  {h.status || "ACTIVE"}
                                </span>
                              </td>
                              <td style={{ padding: "12px 14px" }}>
                                <div style={{ display: "flex", gap: 6 }}>
                                  <button
                                    type="button"
                                    className="btn-outline btn-sm"
                                    onClick={() => {
                                      setEditingHolidayId(h.id);
                                      setHForm({
                                        name: h.name || "",
                                        holidayType: h.holidayType || "PUBLIC",
                                        companyId: h.companyId ? String(h.companyId) : "",
                                        companyName: h.companyName || "",
                                        calendarName: h.calendarName || "",
                                        calendarYear: h.calendarYear || new Date().getFullYear(),
                                        holidayDate: h.holidayDate || sDate || "",
                                        startDate: sDate || "",
                                        endDate: eDate || "",
                                        dayDurationType: h.dayDurationType || "FULL_DAY",
                                        halfDaySession: h.halfDaySession || "MORNING",
                                        locationId: h.locationId ? String(h.locationId) : "",
                                        applicableLocation: h.applicableLocation || "ALL",
                                        resolvedTimezone: h.resolvedTimezone || resolveTzForLocation(h.locationId).timezone,
                                        recurrence: h.recurrence || "NONE",
                                        effectiveStatus: h.effectiveStatus || "EFFECTIVE",
                                        status: h.status || "ACTIVE",
                                        description: h.description || "",
                                      });
                                      setHOpen(true);
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="icon-btn del"
                                    onClick={() => setDeleteTarget({ id: h.id, name: h.name, type: "holiday" })}
                                  >
                                    {IcoTrash}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                );
              })()}
            </div>
          </div>
          )}

          {mainTab === "rules" && (
          /* ── Sending Rules List ── */
          <div className="main-card">
            <div className="card-hdr">
              <div className="card-hdr-title">
                ⚙️ Sending Rules
                <span className="badge" style={{ background: "#D1FAE5", color: "#059669", marginLeft: 4 }}>{rules.length}</span>
              </div>
              <button
                className="btn-primary btn-teal btn-sm"
                onClick={() => {
                  setEditingRuleId(null);
                  setRForm(emptyRule(globalTimezone));
                  setROpen(true);
                }}
              >
                + Add Rule
              </button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ background: "#F8FAFC", borderBottom: "1px solid #E8EDF5" }}>
                    {["Rule Code & Name", "Channel", "Allowed Window", "Restricted Days", "Timezone & Source", "Holiday Behaviour", "Status", "Actions"].map(col => (
                      <th key={col} style={{ padding: "11px 14px", fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rules.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ padding: "48px 20px", textAlign: "center", color: "#94A3B8" }}>
                        <div style={{ fontSize: 32, marginBottom: 8 }}>⚙️</div>
                        <div style={{ fontWeight: 700, color: "#475569", marginBottom: 4 }}>No sending rules configured</div>
                        <div style={{ fontSize: 12.5 }}>Click &ldquo;+ Add Rule&rdquo; to configure channel sending windows.</div>
                      </td>
                    </tr>
                  ) : (
                    rules.map(r => (
                      <tr key={r.id} style={{ borderBottom: "1px solid #F1F5F9" }}>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ fontWeight: 700, color: "#0F172A", fontSize: 13 }}>{r.ruleName || `${r.channel} Policy`}</div>
                          <div style={{ fontFamily: "monospace", fontSize: 11, color: "#64748B" }}>{r.ruleCode || `SR-${r.id}`}</div>
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <span className="badge" style={{ background: "#EEF2FF", color: "#1E40AF" }}>{r.channel}</span>
                        </td>
                        <td style={{ padding: "12px 14px", fontFamily: "monospace", fontSize: 12.5 }}>
                          {r.allowedStartTime} – {r.allowedEndTime}
                        </td>
                        <td style={{ padding: "12px 14px", fontSize: 12, color: "#475569" }}>{r.restrictedDays || "None"}</td>
                        <td style={{ padding: "12px 14px", fontSize: 12 }}>
                          <div>{r.defaultTimezone || globalTimezone}</div>
                          <div style={{ fontSize: 11, color: "#64748B" }}>{r.timezoneSource || "GLOBAL"}</div>
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <span className="badge" style={{ background: "#FFFBEB", color: "#B45309" }}>{r.holidayBehaviour || "BLOCK"}</span>
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <span className="badge" style={r.active ? { background: "#D1FAE5", color: "#059669" } : { background: "#F3F4F6", color: "#6B7280" }}>
                            {r.active ? "Active" : "Off"}
                          </span>
                        </td>
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="btn-outline btn-sm"
                              onClick={() => {
                                setEditingRuleId(r.id);
                                setRForm({
                                  ruleName: r.ruleName || "",
                                  channel: r.channel || "ALL",
                                  allowedStartTime: r.allowedStartTime || "06:00",
                                  allowedEndTime: r.allowedEndTime || "20:00",
                                  allowedDays: r.allowedDays || "MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY",
                                  restrictedDays: r.restrictedDays || "SUNDAY,SATURDAY",
                                  timezoneSource: r.timezoneSource || "GLOBAL",
                                  defaultTimezone: r.defaultTimezone || globalTimezone,
                                  holidayBehaviour: r.holidayBehaviour || "BLOCK",
                                  effectiveFrom: r.effectiveFrom || "",
                                  effectiveTo: r.effectiveTo || "",
                                  active: r.active !== false,
                                });
                                setROpen(true);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="icon-btn del"
                              onClick={() => setDeleteTarget({ id: r.id, name: r.ruleName || r.channel, type: "rule" })}
                            >
                              {IcoTrash}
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
          )}
        </div>
        )}

        {/* ── Live Send Check (Only on Sending Rules tab) ── */}
        {mainTab === "rules" && (
        <div className="check-box" style={{ marginTop: 18, flexDirection: "column", alignItems: "stretch", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div className="check-label">📡 Live Send Compliance Check</div>
              <div style={{ fontSize: 11, color: "#64748B", marginTop: 3 }}>
                Evaluates resolved timezone, holiday status, working day, and channel sending window via backend rules
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <select className="form-select" style={{ width: 110, padding: "7px 26px 7px 10px" }} value={checkCh} onChange={e => setCheckCh(e.target.value)}>
                <option value="EMAIL">EMAIL</option>
                <option value="SMS">SMS</option>
                <option value="WHATSAPP">WHATSAPP</option>
                <option value="ALL">ALL</option>
              </select>
              <select className="form-select" style={{ width: 150, padding: "7px 26px 7px 10px" }} value={checkCompanyId} onChange={e => setCheckCompanyId(e.target.value)}>
                <option value="">All Companies</option>
                {companies.map(c => <option key={c.id} value={String(c.id)}>{c.company_name}</option>)}
              </select>
              <select className="form-select" style={{ width: 150, padding: "7px 26px 7px 10px" }} value={checkLocationId} onChange={e => setCheckLocationId(e.target.value)}>
                <option value="">All Locations</option>
                {serviceLocations.map(l => <option key={l.id} value={String(l.id)}>{l.locationName}</option>)}
              </select>
              <input
                type="datetime-local"
                className="form-input"
                style={{ width: 185, padding: "7px 10px" }}
                value={checkDateTime}
                onChange={e => setCheckDateTime(e.target.value)}
              />
              <input
                className="form-input"
                style={{ width: 145, padding: "7px 10px" }}
                placeholder={globalTimezone || "Timezone"}
                value={checkTz}
                onChange={e => setCheckTz(e.target.value)}
              />
              <button className="btn-primary btn-teal btn-sm" onClick={checkSend}>Check</button>
            </div>
          </div>
          {checkRes && (
            <div style={{ background: "#fff", border: "1px solid #BBF7D0", borderRadius: 10, padding: "10px 14px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10, fontSize: 12 }}>
              <div><strong>Decision:</strong> <span className={`check-result ${checkRes.allowed ? "allowed" : "blocked"}`}>{checkRes.decision || (checkRes.allowed ? "Allowed" : "Blocked")}</span></div>
              <div><strong>Timezone:</strong> {checkRes.resolvedTimezone}</div>
              <div><strong>Local Time:</strong> {checkRes.localDateTime?.replace("T", " ").slice(0, 16)}</div>
              <div><strong>Holiday:</strong> {checkRes.holidayStatus}</div>
              <div><strong>Working Day:</strong> {checkRes.workingDayStatus}</div>
              <div><strong>Rule:</strong> {checkRes.applicableRule}</div>
              <div><strong>Window:</strong> {checkRes.sendingWindowStatus}</div>
              <div style={{ gridColumn: "1 / -1", color: "#475569" }}><strong>Reason:</strong> {checkRes.reason} {!checkRes.allowed && checkRes.nextValidTime ? `· Next valid: ${new Date(checkRes.nextValidTime).toLocaleString()}` : ""}</div>
            </div>
          )}
        </div>
        )}

        {/* ── Location Holiday Calendars (Service Management & Retainership) ── */}
        {mainTab === "locations" && (
        <div className="main-card" style={{ marginTop: 22 }}>
          <div className="card-hdr">
            <div className="card-hdr-title">
              🌏 Location-Specific Holiday Calendars (Service Allocation &amp; Retainership)
              <span className="badge" style={{ background: "#E0F2FE", color: "#0369A1", marginLeft: 4 }}>{locCalendars.length}</span>
            </div>
            <button
              className="btn-primary btn-teal btn-sm"
              onClick={() => {
                setEditingCal(null);
                setCalForm({
                  calendarName: "",
                  calendarYear: new Date().getFullYear(),
                  country: "India",
                  state: "",
                  city: "",
                  zone: "",
                  status: "ACTIVE",
                  description: ""
                });
                setCalModalOpen(true);
              }}
            >
              + New Location Calendar
            </button>
          </div>
          <div className="list-body">
            {locCalendars.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🗓️</div>
                No location holiday calendars configured. Create a calendar and map it to Service Locations, Franchises, or Retainership Agreements.
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
                {locCalendars.map(cal => (
                  <div key={cal.id} className="list-item" style={{ gap: 8 }}>
                    <div className="list-item-row">
                      <div className="list-item-left">
                        <div className="list-item-name">{cal.calendarName}</div>
                        <div className="list-item-meta">
                          {cal.calendarCode} · {cal.calendarYear} · {[cal.city, cal.state, cal.country].filter(Boolean).join(", ")}
                        </div>
                      </div>
                      <span className="badge" style={cal.status === "ACTIVE" ? { background: "#D1FAE5", color: "#059669" } : { background: "#F1F5F9", color: "#64748B" }}>
                        {cal.status}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 6, borderTop: "1px dashed #E2E8F0" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: "#0369A1" }}>
                        {cal.holidayCount || (cal.entries ? cal.entries.length : 0)} Holidays Configured
                      </span>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          className="btn-outline"
                          style={{ padding: "4px 10px", fontSize: 11.5 }}
                          onClick={() => setActiveCalendar(cal)}
                        >
                          Manage Holidays
                        </button>
                        <button
                          className="btn-outline"
                          style={{ padding: "4px 10px", fontSize: 11.5 }}
                          onClick={async () => {
                            try {
                              await api.post(`/sm/holiday-calendars/${cal.id}/copy?targetYear=${(cal.calendarYear || new Date().getFullYear()) + 1}`);
                              notify(`Copied calendar to ${(cal.calendarYear || new Date().getFullYear()) + 1}!`);
                              load();
                            } catch (e) {
                              notify(e?.response?.data?.error || "Failed to copy calendar", "error");
                            }
                          }}
                        >
                          Copy {(cal.calendarYear || new Date().getFullYear()) + 1}
                        </button>
                        <button
                          className="icon-btn del"
                          onClick={() => setDeleteTarget({ id: cal.id, name: cal.calendarName, type: "sm-cal" })}
                        >
                          {IcoTrash}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        )}
        {calModalOpen && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setCalModalOpen(false)}>
            <div className="modal-box" style={{ maxWidth: 620 }}>
              <div className="modal-hdr">
                <div className="modal-hdr-title">{editingCal ? "Edit Location Holiday Calendar" : "New Location Holiday Calendar"}</div>
                <button className="modal-close" onClick={() => setCalModalOpen(false)}>{IcoX}</button>
              </div>
              <div className="modal-body" style={{ overflowX: "hidden" }}>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Calendar Name *</label>
                    <input
                      className="form-input"
                      placeholder="Enter calendar name"
                      value={calForm.calendarName}
                      onChange={e => setCalForm(p => ({ ...p, calendarName: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Calendar Year * ({calForm.calendarYear || new Date().getFullYear()})</label>
                    <input
                      type="date"
                      className="form-input"
                      style={{ width: "100%", minWidth: 0 }}
                      value={`${calForm.calendarYear || new Date().getFullYear()}-01-01`}
                      onChange={e => {
                        if (e.target.value) {
                          const yr = Number(e.target.value.split("-")[0]);
                          if (!Number.isNaN(yr)) setCalForm(p => ({ ...p, calendarYear: yr }));
                        }
                      }}
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <LocationDropdown
                      country={calForm.country || "India"}
                      state={calForm.state || ""}
                      city={calForm.city || ""}
                      onChange={({ country, state, city }) =>
                        setCalForm(p => ({ ...p, country, state, city }))
                      }
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label className="form-label">Zone (From Zone Master)</label>
                    <select
                      className="form-select"
                      value={calForm.zone || ""}
                      onChange={e => setCalForm(p => ({ ...p, zone: e.target.value }))}
                    >
                      <option value="">-- Select Zone --</option>
                      {zones.map(z => {
                        const zName = z.zoneName || z.name || z.zoneCode || `Zone #${z.id}`;
                        return (
                          <option key={z.id || zName} value={zName}>
                            {zName} {z.zoneCode ? `(${z.zoneCode})` : ""}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label className="form-label">Resolved Timezone (Read-Only · From Global / Location Settings)</label>
                    {(() => {
                      const matchingLoc = calForm.city
                        ? serviceLocations.find(l => l.city && l.city.toLowerCase() === calForm.city.trim().toLowerCase())
                        : null;
                      const locTz = extractZoneId(matchingLoc?.timeZone);
                      const resolved = locTz || calForm.resolvedTimezone || globalTimezone;
                      return (
                        <input
                          className="form-input"
                          readOnly
                          value={`${resolved} (${locTz ? "Location Timezone" : "Global Time Zone Settings"})`}
                          style={{ background: "#F1F5F9", color: "#334155", cursor: "not-allowed", fontWeight: 600 }}
                        />
                      );
                    })()}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input
                    className="form-input"
                    placeholder="Optional notes"
                    value={calForm.description}
                    onChange={e => setCalForm(p => ({ ...p, description: e.target.value }))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setCalModalOpen(false)}>Cancel</button>
                <button
                  className="btn-primary btn-teal"
                  disabled={savingCal}
                  onClick={async () => {
                    if (!calForm.calendarName?.trim()) {
                      notify("Calendar Name is required", "error");
                      return;
                    }
                    setSavingCal(true);
                    try {
                      if (editingCal) {
                        await api.put(`/sm/holiday-calendars/${editingCal.id}`, calForm);
                        notify("Calendar updated");
                      } else {
                        await api.post("/sm/holiday-calendars", calForm);
                        notify("Location Holiday Calendar created");
                      }
                      setCalModalOpen(false);
                      load();
                    } catch (e) {
                      notify(e?.response?.data?.error || "Failed to save calendar", "error");
                    } finally {
                      setSavingCal(false);
                    }
                  }}
                >
                  {savingCal ? "Saving..." : "Save Calendar"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Manage Holidays Inside Location Calendar Modal ── */}
        {activeCalendar && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setActiveCalendar(null)}>
            <div className="modal-box" style={{ maxWidth: 640 }}>
              <div className="modal-hdr">
                <div className="modal-hdr-title">🗓️ {activeCalendar.calendarName} ({activeCalendar.calendarYear})</div>
                <button className="modal-close" onClick={() => setActiveCalendar(null)}>{IcoX}</button>
              </div>
              <div className="modal-body">
                <div className="form-grid-2" style={{ marginBottom: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Holiday Name *</label>
                    <input
                      className="form-input"
                      placeholder="e.g. Republic Day"
                      value={entryForm.holidayName}
                      onChange={e => setEntryForm(p => ({ ...p, holidayName: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Holiday Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={entryForm.holidayDate}
                      onChange={e => setEntryForm(p => ({ ...p, holidayDate: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Holiday Type</label>
                    <select
                      className="form-select"
                      value={entryForm.holidayType}
                      onChange={e => setEntryForm(p => ({ ...p, holidayType: e.target.value }))}
                    >
                      <option value="Public">Public</option>
                      <option value="Regional">Regional</option>
                      <option value="Optional">Optional</option>
                      <option value="Company">Company</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ justifyContent: "flex-end" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 700, cursor: "pointer", padding: "8px 0" }}>
                      <input
                        type="checkbox"
                        checked={entryForm.paidHoliday}
                        onChange={e => setEntryForm(p => ({ ...p, paidHoliday: e.target.checked }))}
                      />
                      Paid Holiday (Counts toward Retainer Hours)
                    </label>
                  </div>
                </div>
                <button
                  className="btn-primary btn-teal btn-sm"
                  disabled={savingEntry}
                  style={{ marginBottom: 16 }}
                  onClick={async () => {
                    if (!entryForm.holidayName?.trim() || !entryForm.holidayDate) {
                      notify("Holiday Name and Date are required", "error");
                      return;
                    }
                    setSavingEntry(true);
                    try {
                      await api.post(`/sm/holiday-calendars/${activeCalendar.id}/entries`, entryForm);
                      setEntryForm({ holidayName: "", holidayDate: "", holidayType: "Public", paidHoliday: true, workingDayOverride: false, description: "" });
                      notify("Holiday added to calendar");
                      load();
                    } catch (e) {
                      notify(e?.response?.data?.error || "Failed to add holiday", "error");
                    } finally {
                      setSavingEntry(false);
                    }
                  }}
                >
                  {savingEntry ? "Adding..." : "+ Add Holiday to Calendar"}
                </button>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {(activeCalendar.entries || []).length === 0 ? (
                    <div className="empty-state" style={{ padding: 16 }}>No holidays added yet for this calendar.</div>
                  ) : (
                    (activeCalendar.entries || []).map(ent => (
                      <div key={ent.id} className="list-item">
                        <div className="list-item-row">
                          <div className="list-item-left">
                            <div className="list-item-name">{ent.holidayName}</div>
                            <div className="list-item-meta">
                              {ent.holidayDate} · {ent.holidayType} · {ent.paidHoliday ? "Paid Holiday" : "Unpaid"}
                            </div>
                          </div>
                          <button
                            className="icon-btn del"
                            onClick={() => setDeleteTarget({ id: ent.id, name: ent.holidayName, type: "sm-entry" })}
                          >
                            {IcoTrash}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => setActiveCalendar(null)}>Close</button>
              </div>
            </div>
          </div>
        )}

        {/* ── Holiday Modal ── */}
        {hOpen && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setHOpen(false)}>
            <div className="modal-box" style={{ maxWidth: 560 }}>
              <div className="modal-hdr">
                <div className="modal-hdr-title">{editingHolidayId ? "✏️ Edit Holiday" : "🗓️ Add Holiday"}</div>
                <button className="modal-close" onClick={() => setHOpen(false)}>{IcoX}</button>
              </div>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Holiday Name *</label>
                    <input
                      className="form-input"
                      placeholder="e.g. Diwali"
                      value={hForm.name}
                      onChange={e => setHForm(p => ({ ...p, name: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Holiday Type</label>
                    <select
                      className="form-select"
                      value={hForm.holidayType || "PUBLIC"}
                      onChange={e => setHForm(p => ({ ...p, holidayType: e.target.value }))}
                    >
                      <option value="NATIONAL">National Holiday</option>
                      <option value="PUBLIC">Public Holiday</option>
                      <option value="REGIONAL">Regional Holiday</option>
                      <option value="COMPANY">Company Holiday</option>
                      <option value="OPTIONAL">Optional / Restricted</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company</label>
                    <select
                      className="form-select"
                      value={hForm.companyId || ""}
                      onChange={e => {
                        const comp = companies.find(c => String(c.id) === e.target.value);
                        setHForm(p => ({ ...p, companyId: e.target.value, companyName: comp ? comp.company_name : "" }));
                      }}
                    >
                      <option value="">All Companies</option>
                      {companies.map(c => <option key={c.id} value={String(c.id)}>{c.company_name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Calendar Name</label>
                    <input
                      className="form-input"
                      placeholder="e.g. India National Holiday Calendar 2026"
                      value={hForm.calendarName || ""}
                      onChange={e => setHForm(p => ({ ...p, calendarName: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Day Duration</label>
                    <select
                      className="form-select"
                      value={hForm.dayDurationType || "FULL_DAY"}
                      onChange={e => setHForm(p => ({ ...p, dayDurationType: e.target.value }))}
                    >
                      <option value="FULL_DAY">Full Day</option>
                      <option value="HALF_DAY">Half Day</option>
                    </select>
                  </div>
                  {hForm.dayDurationType === "HALF_DAY" && (
                    <div className="form-group">
                      <label className="form-label">Half-Day Session</label>
                      <select
                        className="form-select"
                        value={hForm.halfDaySession || "MORNING"}
                        onChange={e => setHForm(p => ({ ...p, halfDaySession: e.target.value }))}
                      >
                        <option value="MORNING">Morning</option>
                        <option value="AFTERNOON">Afternoon</option>
                      </select>
                    </div>
                  )}
                  <div className="form-group">
                    <label className="form-label">Start Date *</label>
                    <input
                      className="form-input"
                      type="date"
                      value={hForm.startDate || hForm.holidayDate || ""}
                      style={{ colorScheme: "light" }}
                      onChange={e => {
                        const val = e.target.value;
                        setHForm(p => ({
                          ...p,
                          holidayDate: val,
                          startDate: val,
                          endDate: (!p.endDate || p.endDate < val) ? val : p.endDate,
                        }));
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date *</label>
                    <input
                      className="form-input"
                      type="date"
                      value={hForm.endDate || hForm.startDate || hForm.holidayDate || ""}
                      min={hForm.startDate || hForm.holidayDate || undefined}
                      style={{ colorScheme: "light" }}
                      onChange={e => setHForm(p => ({ ...p, endDate: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Applicable Location</label>
                    <select
                      className="form-select"
                      value={hForm.locationId || ""}
                      onChange={e => {
                        const locId = e.target.value;
                        const loc = serviceLocations.find(l => String(l.id) === String(locId));
                        const resolved = resolveTzForLocation(locId);
                        setHForm(p => ({
                          ...p,
                          locationId: locId,
                          applicableLocation: loc ? loc.locationName : "ALL",
                          resolvedTimezone: resolved.timezone,
                        }));
                      }}
                    >
                      <option value="">All Locations (Global Timezone)</option>
                      {serviceLocations.map(loc => (
                        <option key={loc.id} value={String(loc.id)}>
                          {loc.locationName}{loc.city ? ` (${loc.city})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Resolved Timezone (Read-Only)</label>
                    {(() => {
                      const resolved = resolveTzForLocation(hForm.locationId);
                      return (
                        <input
                          className="form-input"
                          readOnly
                          value={`${resolved.timezone} (${resolved.source === "LOCATION" ? "Location" : "Global"})`}
                          style={{ background: "#F1F5F9", color: "#334155", cursor: "not-allowed", fontWeight: 600 }}
                        />
                      );
                    })()}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Recurrence</label>
                    <select
                      className="form-select"
                      value={hForm.recurrence || "NONE"}
                      onChange={e => setHForm(p => ({ ...p, recurrence: e.target.value }))}
                    >
                      <option value="NONE">One-Time (None)</option>
                      <option value="YEARLY">Yearly</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={hForm.status || "ACTIVE"}
                      onChange={e => setHForm(p => ({ ...p, status: e.target.value }))}
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <input
                    className="form-input"
                    placeholder="Optional description"
                    value={hForm.description}
                    onChange={e => setHForm(p => ({ ...p, description: e.target.value }))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => { setHOpen(false); setEditingHolidayId(null); setHForm(emptyHoliday(globalTimezone)); }}>
                  Cancel
                </button>
                <button className="btn-primary btn-teal" onClick={saveHoliday} disabled={isSavingH}>
                  {isSavingH ? <><span className="btn-spinner" /> Saving…</> : (editingHolidayId ? "Update Holiday" : "Save Holiday")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Rule Modal ── */}
        {rOpen && (
          <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setROpen(false)}>
            <div className="modal-box" style={{ maxWidth: 560 }}>
              <div className="modal-hdr">
                <div className="modal-hdr-title">{editingRuleId ? "✏️ Edit Sending Rule" : "⚙️ Add Sending Rule"}</div>
                <button className="modal-close" onClick={() => setROpen(false)}>{IcoX}</button>
              </div>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Rule Name</label>
                    <input
                      className="form-input"
                      placeholder="e.g. Business Hours Email Policy"
                      value={rForm.ruleName || ""}
                      onChange={e => setRForm(p => ({ ...p, ruleName: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Channel *</label>
                    <select
                      className="form-select"
                      value={rForm.channel}
                      onChange={e => setRForm(p => ({ ...p, channel: e.target.value }))}
                    >
                      <option value="ALL">ALL</option>
                      <option value="EMAIL">EMAIL</option>
                      <option value="SMS">SMS</option>
                      <option value="WHATSAPP">WHATSAPP</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Allowed Start</label>
                    <input
                      className="form-input"
                      type="time"
                      value={rForm.allowedStartTime}
                      onChange={e => setRForm(p => ({ ...p, allowedStartTime: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Allowed End</label>
                    <input
                      className="form-input"
                      type="time"
                      value={rForm.allowedEndTime}
                      onChange={e => setRForm(p => ({ ...p, allowedEndTime: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Timezone Source</label>
                    <select
                      className="form-select"
                      value={rForm.timezoneSource || "GLOBAL"}
                      onChange={e => setRForm(p => ({ ...p, timezoneSource: e.target.value }))}
                    >
                      <option value="GLOBAL">Global Time Zone Settings</option>
                      <option value="COMPANY">Company Preference</option>
                      <option value="LOCATION">Service Location Timezone</option>
                      <option value="OVERRIDE">Explicit Override</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Holiday Behaviour</label>
                    <select
                      className="form-select"
                      value={rForm.holidayBehaviour || "BLOCK"}
                      onChange={e => setRForm(p => ({ ...p, holidayBehaviour: e.target.value }))}
                    >
                      <option value="BLOCK">Block on Holiday</option>
                      <option value="ALLOW">Allow on Holiday</option>
                      <option value="OVERRIDE">Override</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Effective From</label>
                    <input
                      type="date"
                      className="form-input"
                      value={rForm.effectiveFrom || ""}
                      onChange={e => setRForm(p => ({ ...p, effectiveFrom: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Effective To</label>
                    <input
                      type="date"
                      className="form-input"
                      value={rForm.effectiveTo || ""}
                      onChange={e => setRForm(p => ({ ...p, effectiveTo: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Allowed Days (comma-separated)</label>
                  <input
                    className="form-input"
                    placeholder="MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY"
                    value={rForm.allowedDays || ""}
                    onChange={e => setRForm(p => ({ ...p, allowedDays: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Restricted Days (comma-separated)</label>
                  <input
                    className="form-input"
                    placeholder="SUNDAY,SATURDAY"
                    value={rForm.restrictedDays}
                    onChange={e => setRForm(p => ({ ...p, restrictedDays: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Default Timezone (Inherited from Global Time Zone Settings)</label>
                  <input
                    className="form-input"
                    placeholder={globalTimezone}
                    value={rForm.defaultTimezone}
                    onChange={e => setRForm(p => ({ ...p, defaultTimezone: e.target.value }))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-outline" onClick={() => { setROpen(false); setEditingRuleId(null); setRForm(emptyRule(globalTimezone)); }}>
                  Cancel
                </button>
                <button className="btn-primary btn-teal" onClick={saveRule} disabled={isSavingR}>
                  {isSavingR ? <><span className="btn-spinner" /> Saving…</> : (editingRuleId ? "Update Rule" : "Save Rule")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Delete Confirmation Modal ── */}
        {deleteTarget && (
          <DeleteConfirmModal
            title={deleteTarget.type === "holiday" ? "Delete Holiday?" : "Delete Rule?"}
            description={
              deleteTarget.type === "holiday"
                ? <>Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This action cannot be undone.</>
                : <>Are you sure you want to delete the <strong>{deleteTarget.name}</strong> rule? This action cannot be undone.</>
            }
            onConfirm={handleConfirmDelete}
            onCancel={() => setDeleteTarget(null)}
          />
        )}

        {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    </>
  );
}