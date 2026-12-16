import { useState, useEffect, useCallback, useRef } from "react";
import API from "../api/api";
import {
  getDropdownOptions,
  getCountries,
  getStatesByCountry,
  getCitiesByState,
} from "../data/dropdownService";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const toTypeCode = (lk) => lk.toUpperCase().replace(/[^A-Z0-9]/g, "_");

const normalize = (item) => ({
  id:   item.id,
  code: item.code,   // ← backend uses code for parent matching
  name: item.value || item.name || item.code || "",
});

const sortAndNorm = (arr) =>
  (arr || [])
    .filter((v) => v.isActive !== false)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
    .map(normalize);

// ─── Parent lookup map ────────────────────────────────────────────────────────
const PARENT_MAP = {
  "state":          "country",
  "state/province": "country",
  "district":       ["state", "state/province"],
  "city":           ["district", "state", "state/province"],
  "zone":           ["city", "district"],
  "ward":           ["zone", "city"],
  "locality":       ["ward", "zone"],
};

// ─── fieldKey ─────────────────────────────────────────────────────────────────
export function fieldKey(f) {
  const base = (f.lookup || f.name || "").toLowerCase().trim();
  return base.replace(/[^a-z0-9]/g, "_");
}

// ─── API callers ──────────────────────────────────────────────────────────────

// Root fetch (country / root geo) from centralized bizcoreDropdowns.json
function fetchRoot(lk) {
  const key = toTypeCode(lk);
  const opts = key === "COUNTRY" ? getCountries() : getDropdownOptions(key);
  return Promise.resolve(opts.map((o, i) => ({ id: o.code || String(i + 1), code: o.code, name: o.label || o.value })));
}

// Child fetch (state / city / zone) from centralized bizcoreDropdowns.json
function fetchChildren(childLk, parentCode) {
  const key = toTypeCode(childLk);
  let list = [];
  if (key === "STATE" || key === "STATE_PROVINCE") {
    list = getStatesByCountry(parentCode).map((s) => ({ id: s, code: s.toLowerCase().replace(/[^a-z0-9]+/g, "_"), name: s }));
  } else if (key === "CITY" || key === "DISTRICT") {
    list = getCitiesByState(parentCode).map((c) => ({ id: c, code: c.toLowerCase().replace(/[^a-z0-9]+/g, "_"), name: c }));
  } else {
    list = getDropdownOptions(key).map((o, i) => ({ id: o.code || String(i + 1), code: o.code, name: o.label || o.value }));
  }
  return Promise.resolve(list);
}

// ─── useGeography ─────────────────────────────────────────────────────────────
export function useGeography(initial = {}) {
  const [fieldDefs,  setFieldDefs]  = useState([]);
  const [defLoading, setDefLoading] = useState(true);
  const [values,     setValues]     = useState({});
  const [options,    setOptions]    = useState({});

  // Track last parent CODE used per child key → prevent duplicate fetches
  const lastParentCode = useRef({});

  // ── 1. Load /geography/definition (fallback to default JSON Country/State/City) ──
  useEffect(() => {
    const defaultDefs = [
      { order: 1, name: "Country", lookup: "country", freefield: false },
      { order: 2, name: "State", lookup: "state", freefield: false },
      { order: 3, name: "City", lookup: "city", freefield: false },
    ];
    API.get("/geography/definition")
      .then((r) => {
        const raw = r.data?.fieldDefinitions;
        let defs = [];
        try { defs = raw ? JSON.parse(raw) : []; } catch { defs = []; }
        setFieldDefs((defs.length ? defs : defaultDefs).sort((a, b) => Number(a.order) - Number(b.order)));
      })
      .catch(() => setFieldDefs(defaultDefs))
      .finally(() => setDefLoading(false));
  }, []);

  // ── 2. On fieldDefs ready: init values + fetch root options ───────────────
  useEffect(() => {
    if (defLoading || fieldDefs.length === 0) return;

    const initVals = {};
    fieldDefs.forEach((f) => { initVals[fieldKey(f)] = ""; });
    setValues(initVals);
    lastParentCode.current = {};

    fieldDefs.forEach((f) => {
      if (f.freefield) return;
      const lk = (f.lookup || "").toLowerCase().trim();
      if (!lk || PARENT_MAP[lk]) return; // skip children — only fetch roots
      fetchRoot(lk)
        .then((rows) => setOptions((p) => ({ ...p, [fieldKey(f)]: rows })))
        .catch(() => {});
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defLoading, fieldDefs]);

  // ── 3. Watch values+options: fetch child options when parent changes ───────
  useEffect(() => {
    if (fieldDefs.length === 0) return;

    fieldDefs.forEach((childDef) => {
      if (childDef.freefield) return;
      const childLk   = (childDef.lookup || "").toLowerCase().trim();
      const parentLks = PARENT_MAP[childLk];
      if (!parentLks) return;

      const parentLkArr = Array.isArray(parentLks) ? parentLks : [parentLks];
      const parentDef = fieldDefs.find((p) =>
        parentLkArr.includes((p.lookup || "").toLowerCase().trim())
      );
      if (!parentDef) return;

      const childKey_  = fieldKey(childDef);
      const parentKey_ = fieldKey(parentDef);
      const parentId   = values[parentKey_];

      if (!parentId) {
        // Parent cleared → clear child
        if (lastParentCode.current[childKey_] !== "") {
          lastParentCode.current[childKey_] = "";
          setOptions((p) => ({ ...p, [childKey_]: [] }));
          setValues((p) => (p[childKey_] ? { ...p, [childKey_]: "" } : p));
        }
        return;
      }

      // ✅ Resolve parent CODE or Name from options list
      const parentOpts = options[parentKey_] || [];
      const parentItem = parentOpts.find((o) =>
        String(o.id) === String(parentId) ||
        String(o.code).toLowerCase() === String(parentId).toLowerCase() ||
        String(o.name).toLowerCase() === String(parentId).toLowerCase()
      );
      const parentCode = parentItem?.code || parentItem?.name || String(parentId);

      if (!parentCode) return; // options not loaded yet

      // Skip if already fetched for this parent code
      if (lastParentCode.current[childKey_] === parentCode) return;
      lastParentCode.current[childKey_] = parentCode;

      fetchChildren(childLk, parentCode)
        .then((rows) => setOptions((p) => ({ ...p, [childKey_]: rows })))
        .catch(() => setOptions((p) => ({ ...p, [childKey_]: [] })));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, options, fieldDefs]);

  // ── Auto-resolve names/codes in values to item IDs once options arrive ─────
  useEffect(() => {
    Object.keys(options).forEach((key) => {
      const currentVal = values[key];
      if (!currentVal) return;
      const opts = options[key] || [];
      if (opts.some((o) => String(o.id) === String(currentVal))) return;
      const matched = opts.find(
        (o) =>
          String(o.name).toLowerCase() === String(currentVal).toLowerCase() ||
          String(o.code).toLowerCase() === String(currentVal).toLowerCase()
      );
      if (matched) {
        setValues((p) => ({ ...p, [key]: String(matched.id) }));
      }
    });
  }, [options, values]);

  // ── setValue — set value + cascade-clear all downstream children ──────────
  const setValue = useCallback((key, val) => {
    setValues((prev) => {
      const next = { ...prev, [key]: val };
      const changedDef = fieldDefs.find((f) => fieldKey(f) === key);
      if (!changedDef) return next;
      const changedLk = (changedDef.lookup || "").toLowerCase().trim();

      const clearDownstream = (parentLk) => {
        fieldDefs.forEach((f) => {
          const fLk = (f.lookup || "").toLowerCase().trim();
          const fParent = PARENT_MAP[fLk];
          const fParentArr = fParent
            ? (Array.isArray(fParent) ? fParent : [fParent])
            : [];
          if (fParentArr.includes(parentLk)) {
            const fKey = fieldKey(f);
            next[fKey] = "";
            lastParentCode.current[fKey] = "";
            clearDownstream(fLk);
          }
        });
      };
      clearDownstream(changedLk);
      return next;
    });
  }, [fieldDefs]);

  // ── seed — restore saved record values ────────────────────────────────────
  const seed = useCallback((savedVals = {}) => {
    lastParentCode.current = {};
    setValues((prev) => ({ ...prev, ...savedVals }));
  }, []);

  // ── reset ─────────────────────────────────────────────────────────────────
  const reset = useCallback(() => {
    lastParentCode.current = {};
    const cleared = {};
    fieldDefs.forEach((f) => { cleared[fieldKey(f)] = ""; });
    setValues(cleared);
    fieldDefs.forEach((f) => {
      if (f.freefield) return;
      const lk = (f.lookup || "").toLowerCase().trim();
      if (!lk || PARENT_MAP[lk]) return;
      fetchRoot(lk)
        .then((rows) => setOptions((p) => ({ ...p, [fieldKey(f)]: rows })))
        .catch(() => {});
    });
  }, [fieldDefs]);

  // ── buildGeoPayload ───────────────────────────────────────────────────────
  const buildGeoPayload = useCallback((prefix = "geo") => {
    const p = prefix ? `${prefix}_` : "";
    const result = {};
    fieldDefs.forEach((f) => {
      const key  = fieldKey(f);
      const val  = values[key] || "";
      const slug = f.name.toLowerCase().replace(/[^a-z0-9]/g, "_");
      if (f.freefield) {
        result[`${p}${slug}`] = val;
      } else {
        const list  = options[key] || [];
        const found = list.find((x) => String(x.id) === String(val));
        result[`${p}${slug}_id`]   = val || null;
        result[`${p}${slug}_name`] = found?.name || "";
        result[`${p}${slug}_code`] = found?.code || "";
      }
    });
    return result;
  }, [fieldDefs, values, options]);

  return { fieldDefs, defLoading, values, options, setValue, buildGeoPayload, seed, reset };
}

// ─── geoApi ───────────────────────────────────────────────────────────────────
export const geoApi = {
  getDefinition:  ()          => API.get("/geography/definition"),
  saveDefinition: (data)      => API.post("/geography/definition", data),

  getAllCountries: ()          => API.get("/geography/country/getAll"),
  addCountry:     (data)      => API.post("/geography/country/add", data),
  updateCountry:  (id, data)  => API.put(`/geography/country/update/${id}`, data),
  deleteCountry:  (id)        => API.delete(`/geography/country/delete/${id}`),

  getAllStates:        ()      => API.get("/geography/state/getAll"),
  getStatesByCountry: (cId)   => API.get(`/geography/state/byCountry/${cId}`),
  addState:           (data)  => API.post("/geography/state/add", data),
  updateState:        (id, d) => API.put(`/geography/state/update/${id}`, d),
  deleteState:        (id)    => API.delete(`/geography/state/delete/${id}`),

  getAllDistricts:      ()     => API.get("/geography/district/getAll"),
  getDistrictsByState: (sId)  => API.get(`/geography/district/byState/${sId}`),
  addDistrict:         (data) => API.post("/geography/district/add", data),
  updateDistrict:      (id,d) => API.put(`/geography/district/update/${id}`, d),
  deleteDistrict:      (id)   => API.delete(`/geography/district/delete/${id}`),

  getAllCities:         ()     => API.get("/geography/city/getAll"),
  getCitiesByDistrict: (dId)  => API.get(`/geography/city/byDistrict/${dId}`),
  addCity:             (data) => API.post("/geography/city/add", data),
  updateCity:          (id,d) => API.put(`/geography/city/update/${id}`, d),
  deleteCity:          (id)   => API.delete(`/geography/city/delete/${id}`),
};