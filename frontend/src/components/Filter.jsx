import React, { useState, useEffect, useRef } from "react";

const OPERATORS = {
  text: [
    { value: "contains",     label: "contains" },
    { value: "not_contains", label: "doesn't contain" },
    { value: "equals",       label: "is" },
    { value: "not_equals",   label: "isn't" },
    { value: "starts_with",  label: "starts with" },
    { value: "ends_with",    label: "ends with" },
    { value: "is_empty",     label: "is empty" },
    { value: "is_not_empty", label: "is not empty" },
  ],
  number: [
    { value: "equals",  label: "=" },
    { value: "not_equals", label: "≠" },
    { value: "gt",  label: ">" },
    { value: "gte", label: "≥" },
    { value: "lt",  label: "<" },
    { value: "lte", label: "≤" },
    { value: "between", label: "between" },
    { value: "is_empty",     label: "is empty" },
    { value: "is_not_empty", label: "is not empty" },
  ],
  date: [
    { value: "equals",  label: "on" },
    { value: "before",  label: "before" },
    { value: "after",   label: "after" },
    { value: "between", label: "between" },
    { value: "is_empty",     label: "is empty" },
    { value: "is_not_empty", label: "is not empty" },
  ],
  enum: [
    { value: "equals",     label: "is" },
    { value: "not_equals", label: "isn't" },
    { value: "in",         label: "is any of" },
    { value: "not_in",     label: "is none of" },
    { value: "is_empty",     label: "is empty" },
    { value: "is_not_empty", label: "is not empty" },
  ],
};

const NO_VALUE_OPS = new Set(["is_empty", "is_not_empty"]);
const TWO_VALUE_OPS = new Set(["between"]);

// ── Utility ──────────────────────────────────────────────────────────────────
function uid() { return Math.random().toString(36).slice(2); }

function emptyRule(fields) {
  const f = fields[0] || { key: "", type: "text" };
  return {
    id: uid(),
    type: "rule",
    field: f.key,
    fieldType: f.type,
    operator: OPERATORS[f.type]?.[0]?.value || "equals",
    value: "",
    value2: "",
  };
}

function emptyGroup(fields) {
  return {
    id: uid(),
    type: "group",
    condition: "AND",
    rules: [emptyRule(fields)],
  };
}

// ── Build backend-compatible filter tree (strips UI-only props) ───────────────
function buildTree(node) {
  if (node.type === "rule") {
    return {
      field:    node.field,
      operator: node.operator,
      value:    node.value || null,
      value2:   node.value2 || null,
    };
  }
  return {
    condition: node.condition,
    rules: node.rules.map(buildTree),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function RuleRow({ rule, fields, onChange, onRemove }) {
  const field = fields.find(f => f.key === rule.field) || fields[0] || {};
  const ops   = OPERATORS[field.type || "text"] || OPERATORS.text;

  const handleField = (e) => {
    const newField = fields.find(f => f.key === e.target.value) || {};
    const firstOp  = OPERATORS[newField.type || "text"]?.[0]?.value || "equals";
    onChange({ ...rule, field: e.target.value, fieldType: newField.type || "text", operator: firstOp, value: "", value2: "" });
  };

  const handleOp = (e) => {
    onChange({ ...rule, operator: e.target.value, value: "", value2: "" });
  };

  const noVal = NO_VALUE_OPS.has(rule.operator);
  const twoVal = TWO_VALUE_OPS.has(rule.operator);

  return (
    <div style={styles.ruleRow}>
      {/* Field selector */}
      <select value={rule.field} onChange={handleField} style={styles.select}>
        {fields.map(f => <option key={f.key} value={f.key}>{f.label}</option>)}
      </select>

      {/* Operator selector */}
      <select value={rule.operator} onChange={handleOp} style={{ ...styles.select, minWidth: 130 }}>
        {ops.map(op => <option key={op.value} value={op.value}>{op.label}</option>)}
      </select>

      {/* Value input(s) */}
      {!noVal && (
        <>
          {field.type === "enum" && field.options ? (
            <select
              value={rule.value}
              onChange={e => onChange({ ...rule, value: e.target.value })}
              style={styles.select}
            >
              <option value="">— select —</option>
              {field.options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : (
            <input
              type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
              value={rule.value}
              placeholder="value"
              onChange={e => onChange({ ...rule, value: e.target.value })}
              style={styles.input}
            />
          )}
          {twoVal && (
            <input
              type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
              value={rule.value2}
              placeholder="and"
              onChange={e => onChange({ ...rule, value2: e.target.value })}
              style={{ ...styles.input, maxWidth: 90 }}
            />
          )}
        </>
      )}

      {/* Remove rule */}
      <button onClick={onRemove} style={styles.iconBtn} title="Remove condition">
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
  );
}

function GroupNode({ group, fields, onChange, onRemove, depth }) {
  const update = (updatedGroup) => onChange(updatedGroup);

  const updateRule = (idx, updated) => {
    const rules = [...group.rules];
    rules[idx] = updated;
    update({ ...group, rules });
  };

  const removeChild = (idx) => {
    const rules = group.rules.filter((_, i) => i !== idx);
    if (rules.length === 0) { onRemove(); return; }
    update({ ...group, rules });
  };

  const addRule = () => {
    update({ ...group, rules: [...group.rules, emptyRule(fields)] });
  };

  const addGroup = () => {
    update({ ...group, rules: [...group.rules, emptyGroup(fields)] });
  };

  const toggleCondition = () => {
    update({ ...group, condition: group.condition === "AND" ? "OR" : "AND" });
  };

  const isRoot = depth === 0;

  return (
    <div style={{ ...styles.group, borderColor: depth === 0 ? "#E2E8F0" : "#C7D2FE", background: depth === 0 ? "#F8FAFC" : "#EEF2FF", marginTop: depth === 0 ? 0 : 8 }}>
      {/* Group header */}
      <div style={styles.groupHeader}>
        <button onClick={toggleCondition} style={styles.conditionBtn}>
          {group.condition}
        </button>
        <span style={{ fontSize: 11, color: "#94A3B8", flex: 1 }}>
          {group.condition === "AND" ? "All conditions must match" : "Any condition must match"}
        </span>
        {!isRoot && (
          <button onClick={onRemove} style={{ ...styles.iconBtn, color: "#EF4444" }} title="Remove group">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        )}
      </div>

      {/* Children */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {group.rules.map((child, idx) => (
          child.type === "group" ? (
            <GroupNode
              key={child.id}
              group={child}
              fields={fields}
              onChange={updated => updateRule(idx, updated)}
              onRemove={() => removeChild(idx)}
              depth={depth + 1}
            />
          ) : (
            <RuleRow
              key={child.id}
              rule={child}
              fields={fields}
              onChange={updated => updateRule(idx, updated)}
              onRemove={() => removeChild(idx)}
            />
          )
        ))}
      </div>

      {/* Add buttons */}
      <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
        <button onClick={addRule} style={styles.addBtn}>
          + condition
        </button>
        {depth < 2 && (
          <button onClick={addGroup} style={{ ...styles.addBtn, color: "#7C3AED", borderColor: "#C4B5FD" }}>
            + group
          </button>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main ZohoFilter component
// ─────────────────────────────────────────────────────────────────────────────

export default function ZohoFilter({
  module,
  fields = [],
  onFilter,
  onClear,
  onSaved,          // ← called after a filter is saved, passes the new SavedFilter object
  apiFilterUrl,
  savedFiltersUrl,
  api,
}) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [tree, setTree]             = useState(() => emptyGroup(fields));
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");

  // Saved filters
  const [savedFilters, setSavedFilters]   = useState([]);
  const [activeFilter, setActiveFilter]   = useState(null);
  const [isFiltering, setIsFiltering]     = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveName, setSaveName]           = useState("");
  const [saveLoading, setSaveLoading]     = useState(false);
  const [renameId, setRenameId]           = useState(null);
  const [menuId, setMenuId]               = useState(null);
  const menuRef = useRef(null);

  // Active filter label for toolbar
  const [activeLabel, setActiveLabel] = useState("");

  // ── Load saved filters on mount ────────────────────────────────────────
  useEffect(() => {
    loadSavedFilters();
  }, []);

  // Close context menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuId(null);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const loadSavedFilters = async () => {
    try {
      const r = await api.get(savedFiltersUrl);
      setSavedFilters(Array.isArray(r.data) ? r.data : []);
    } catch {
      setSavedFilters([]);
    }
  };

  // ── Apply filter tree ──────────────────────────────────────────────────
  const applyFilter = async (treeToApply, label) => {
    setLoading(true);
    setError("");
    try {
      const payload = buildTree(treeToApply);
      const r = await api.post(apiFilterUrl, payload);
      onFilter(r.data, payload);
      setIsFiltering(true);
      setActiveLabel(label || "Custom Filter");
      setFilterOpen(false);
    } catch (e) {
      setError("Filter failed. Check your conditions.");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => applyFilter(tree, "Custom Filter");

  const handleClear = () => {
    setTree(emptyGroup(fields));
    setActiveFilter(null);
    setIsFiltering(false);
    setActiveLabel("");
    onClear();
  };

  // ── Saved filter: apply ────────────────────────────────────────────────
  const applySaved = async (sf) => {
    try {
      const parsed = typeof sf.criteria === "string" ? JSON.parse(sf.criteria) : sf.criteria;
      // Reconstruct UI tree for editing
      const uiTree = backendToUiTree(parsed, fields);
      setTree(uiTree);
      setActiveFilter(sf);
      await applyFilter(uiTree, sf.name);
    } catch (e) {
      setError("Could not load saved filter.");
    }
  };

  // ── Save current filter ────────────────────────────────────────────────
  const handleSave = async () => {
    if (!saveName.trim()) return;
    setSaveLoading(true);
    try {
      const criteria = JSON.stringify(buildTree(tree));
      let sf;
      if (renameId) {
        const r = await api.put(`${savedFiltersUrl}/${renameId}`, { name: saveName, criteria });
        sf = r.data;
        setSavedFilters(prev => prev.map(f => f.id === renameId ? sf : f));
      } else {
        const r = await api.post(savedFiltersUrl, { name: saveName, criteria, module });
        sf = r.data;
        setSavedFilters(prev => [...prev, sf]);
        // Notify parent so it can add to its sidebar saved-filters list
        if (onSaved) onSaved(sf);
      }
      setSaveDialogOpen(false);
      setSaveName("");
      setRenameId(null);
      setFilterOpen(false); // collapse filter panel after saving
    } catch {
      setError("Failed to save filter.");
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteSaved = async (id) => {
    try {
      await api.delete(`${savedFiltersUrl}/${id}`);
      setSavedFilters(prev => prev.filter(f => f.id !== id));
      if (activeFilter?.id === id) handleClear();
    } catch {
      setError("Failed to delete filter.");
    }
    setMenuId(null);
  };

  const openRename = (sf) => {
    setRenameId(sf.id);
    setSaveName(sf.name);
    setSaveDialogOpen(true);
    setMenuId(null);
  };

  // ── Reconstruct UI tree from backend JSON ──────────────────────────────
  function backendToUiTree(node, fields) {
    if (node.rules) {
      return {
        id: uid(),
        type: "group",
        condition: node.condition || "AND",
        rules: node.rules.map(r => backendToUiTree(r, fields)),
      };
    }
    const field = fields.find(f => f.key === node.field) || { key: node.field, type: "text" };
    return {
      id: uid(),
      type: "rule",
      field: field.key,
      fieldType: field.type,
      operator: node.operator || "equals",
      value: node.value || "",
      value2: node.value2 || "",
    };
  }

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <>
      {/* ── Toolbar badge (shows when a filter is active) ── */}
      {isFiltering && (
        <div style={styles.filterBadge}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#2563EB" }}>
            Filter By {activeLabel}
          </span>
          <button
            onClick={() => setFilterOpen(true)}
            style={{ ...styles.badgeBtn, color: "#2563EB" }}
            title="Edit filter"
          >
            <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit
          </button>
          <button
            onClick={handleClear}
            style={{ ...styles.badgeBtn, color: "#EF4444" }}
            title="Clear filter"
          >
            <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
            Clear
          </button>
        </div>
      )}

      {/* ── Filter panel (collapsible section inside existing sidebar) ── */}
      <div>
        {/* Filter section header */}
        <div
          style={styles.sectionHeader}
          onClick={() => setFilterOpen(p => !p)}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#2563EB" strokeWidth="2.5">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
            </svg>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#0F172A", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Filter By Fields
            </span>
          </span>
          <span style={{ fontSize: 11, color: "#94A3B8" }}>{filterOpen ? "▲" : "▼"}</span>
        </div>

        {filterOpen && (
          <div style={styles.filterPanel}>
            {/* Error */}
            {error && (
              <div style={styles.errorBox}>{error}</div>
            )}

            {/* ── Filter builder ── */}
            <GroupNode
              group={tree}
              fields={fields}
              onChange={setTree}
              onRemove={() => setTree(emptyGroup(fields))}
              depth={0}
            />

            {/* ── Actions ── */}
            <div style={styles.actionRow}>
              <button
                onClick={handleApply}
                disabled={loading}
                style={styles.applyBtn}
              >
                {loading ? "Applying…" : "Apply Filter"}
              </button>
              <button onClick={handleClear} style={styles.clearBtn}>Clear</button>
            </div>

            {/* ── Save filter ── */}
            <button
              onClick={() => { setRenameId(null); setSaveName(""); setSaveDialogOpen(true); }}
              style={styles.saveLink}
            >
              💾 Save filter as view…
            </button>

            {/* ── Saved filters list ── */}
            {savedFilters.length > 0 && (
              <div style={{ marginTop: 10 }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
                  Saved Filters
                </div>
                <div ref={menuRef} style={{ position: "relative" }}>
                  {savedFilters.map(sf => (
                    <div
                      key={sf.id}
                      style={{
                        ...styles.savedItem,
                        background: activeFilter?.id === sf.id ? "#EFF6FF" : "#F8FAFC",
                        borderColor: activeFilter?.id === sf.id ? "#BFDBFE" : "#E2E8F0",
                        color: activeFilter?.id === sf.id ? "#1D4ED8" : "#374151",
                      }}
                    >
                      <span
                        style={{ flex: 1, cursor: "pointer", fontSize: 12, fontWeight: activeFilter?.id === sf.id ? 700 : 400 }}
                        onClick={() => activeFilter?.id === sf.id ? handleClear() : applySaved(sf)}
                      >
                        {sf.name}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); setMenuId(menuId === sf.id ? null : sf.id); }}
                        style={styles.menuBtn}
                        title="Options"
                      >
                        ···
                      </button>

                      {/* Context menu */}
                      {menuId === sf.id && (
                        <div style={styles.contextMenu}>
                          <div style={styles.ctxItem} onClick={() => openRename(sf)}>✏️ Rename</div>
                          <div style={{ ...styles.ctxItem, color: "#EF4444" }} onClick={() => handleDeleteSaved(sf.id)}>🗑 Delete</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Save dialog ── */}
      {saveDialogOpen && (
        <div style={styles.dialogOverlay} onClick={() => setSaveDialogOpen(false)}>
          <div style={styles.dialog} onClick={e => e.stopPropagation()}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>
              {renameId ? "Rename Filter" : "Save Filter"}
            </div>
            <input
              autoFocus
              placeholder="Filter name…"
              value={saveName}
              onChange={e => setSaveName(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") handleSave(); if (e.key === "Escape") setSaveDialogOpen(false); }}
              style={styles.dialogInput}
            />
            <div style={{ display: "flex", gap: 8, marginTop: 12, justifyContent: "flex-end" }}>
              <button onClick={() => { setSaveDialogOpen(false); setRenameId(null); }} style={styles.clearBtn}>Cancel</button>
              <button onClick={handleSave} disabled={saveLoading || !saveName.trim()} style={styles.applyBtn}>
                {saveLoading ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────
const styles = {
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    cursor: "pointer",
    padding: "8px 0",
    userSelect: "none",
  },
  filterPanel: {
    display: "flex",
    flexDirection: "column",
    gap: 0,
    paddingBottom: 4,
  },
  group: {
    border: "1.5px solid #E2E8F0",
    borderRadius: 10,
    padding: "10px 10px 8px",
    background: "#F8FAFC",
  },
  groupHeader: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  conditionBtn: {
    fontSize: 11,
    fontWeight: 800,
    color: "#2563EB",
    background: "#DBEAFE",
    border: "1.5px solid #93C5FD",
    borderRadius: 6,
    padding: "2px 10px",
    cursor: "pointer",
    letterSpacing: "0.04em",
  },
  ruleRow: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    flexWrap: "wrap",
  },
  select: {
    fontSize: 12,
    border: "1.5px solid #E2E8F0",
    borderRadius: 7,
    padding: "4px 6px",
    background: "#fff",
    color: "#1E293B",
    outline: "none",
    cursor: "pointer",
    minWidth: 100,
    maxWidth: 150,
  },
  input: {
    fontSize: 12,
    border: "1.5px solid #E2E8F0",
    borderRadius: 7,
    padding: "4px 7px",
    background: "#fff",
    color: "#1E293B",
    outline: "none",
    width: 100,
    flex: 1,
    minWidth: 60,
  },
  iconBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#94A3B8",
    padding: "3px",
    display: "flex",
    alignItems: "center",
    borderRadius: 4,
  },
  addBtn: {
    fontSize: 11,
    fontWeight: 600,
    color: "#2563EB",
    border: "1.5px dashed #93C5FD",
    borderRadius: 6,
    padding: "3px 10px",
    background: "transparent",
    cursor: "pointer",
  },
  actionRow: {
    display: "flex",
    gap: 8,
    marginTop: 10,
  },
  applyBtn: {
    flex: 1,
    fontSize: 12,
    fontWeight: 700,
    color: "#fff",
    background: "#2563EB",
    border: "none",
    borderRadius: 8,
    padding: "7px 12px",
    cursor: "pointer",
  },
  clearBtn: {
    fontSize: 12,
    fontWeight: 600,
    color: "#64748B",
    background: "#F1F5F9",
    border: "1.5px solid #E2E8F0",
    borderRadius: 8,
    padding: "7px 12px",
    cursor: "pointer",
  },
  saveLink: {
    fontSize: 11,
    color: "#7C3AED",
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "6px 0 0",
    textAlign: "left",
    fontWeight: 600,
  },
  savedItem: {
    display: "flex",
    alignItems: "center",
    padding: "6px 8px",
    borderRadius: 7,
    border: "1.5px solid",
    marginBottom: 4,
    position: "relative",
  },
  menuBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 14,
    color: "#94A3B8",
    padding: "0 4px",
    fontWeight: 900,
    letterSpacing: 1,
  },
  contextMenu: {
    position: "absolute",
    right: 0,
    top: "100%",
    background: "#fff",
    border: "1.5px solid #E2E8F0",
    borderRadius: 8,
    boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
    zIndex: 9999,
    minWidth: 120,
    overflow: "hidden",
  },
  ctxItem: {
    padding: "8px 14px",
    fontSize: 12,
    cursor: "pointer",
    fontWeight: 500,
  },
  filterBadge: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "4px 10px",
    background: "#EFF6FF",
    border: "1.5px solid #BFDBFE",
    borderRadius: 8,
    marginBottom: 4,
    flexWrap: "wrap",
  },
  badgeBtn: {
    display: "flex",
    alignItems: "center",
    gap: 3,
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: 11,
    fontWeight: 600,
    padding: "1px 6px",
  },
  errorBox: {
    fontSize: 11,
    color: "#DC2626",
    background: "#FEE2E2",
    borderRadius: 6,
    padding: "6px 10px",
    marginBottom: 8,
  },
  dialogOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.35)",
    zIndex: 99999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  dialog: {
    background: "#fff",
    borderRadius: 14,
    padding: "20px 24px",
    minWidth: 280,
    boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
  },
  dialogInput: {
    width: "100%",
    fontSize: 13,
    padding: "8px 10px",
    border: "1.5px solid #CBD5E1",
    borderRadius: 8,
    outline: "none",
    boxSizing: "border-box",
  },
};