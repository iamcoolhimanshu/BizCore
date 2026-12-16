import React, { useState, useEffect, useRef, useMemo } from "react";
import { useLocationData } from "../hooks/useLocationData";

const FIELD_THEMES = {
  country: {
    accent: "#4F46E5",
    accentDark: "#3730A3",
    lightBg: "#EEF2FF",
    border: "#C7D2FE",
    gradient: "linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)",
    pillBg: "#E0E7FF",
    pillColor: "#3730A3",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
  state: {
    accent: "#0D9488",
    accentDark: "#0F766E",
    lightBg: "#F0FDFA",
    border: "#99F6E4",
    gradient: "linear-gradient(135deg, #0D9488 0%, #059669 100%)",
    pillBg: "#CCFBF1",
    pillColor: "#0F766E",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
        <line x1="8" y1="2" x2="8" y2="18" />
        <line x1="16" y1="6" x2="16" y2="22" />
      </svg>
    ),
  },
  city: {
    accent: "#7C3AED",
    accentDark: "#5B21B6",
    lightBg: "#F5F3FF",
    border: "#DDD6FE",
    gradient: "linear-gradient(135deg, #7C3AED 0%, #9333EA 100%)",
    pillBg: "#EDE9FE",
    pillColor: "#5B21B6",
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
};

function SearchableCombo({
  themeKey = "country",
  headerTitle,
  value,
  displayText,
  selectedBadge,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  disabled,
  loading,
  error,
  onSelect,
  onClear,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const theme = FIELD_THEMES[themeKey] || FIELD_THEMES.country;

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        (o.label || "").toLowerCase().includes(q) ||
        (o.code || "").toLowerCase().includes(q)
    );
  }, [options, query]);

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      {/* Trigger Box */}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => {
          if (!disabled) {
            setOpen((v) => !v);
            setQuery("");
          }
        }}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            setOpen((v) => !v);
            setQuery("");
          }
        }}
        style={{
          width: "100%",
          minHeight: "42px",
          padding: "6px 10px 6px 8px",
          borderRadius: "11px",
          border: `1.5px solid ${
            error ? "#DC2626" : open ? theme.accent : displayText ? theme.border : "#CBD5E1"
          }`,
          background: disabled ? "#F8FAFC" : displayText ? "#FFFFFF" : "#FFFFFF",
          color: displayText ? "#0F172A" : "#94A3B8",
          fontSize: "13.5px",
          fontWeight: displayText ? 600 : 400,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "8px",
          cursor: disabled ? "not-allowed" : "pointer",
          boxSizing: "border-box",
          boxShadow: open ? `0 0 0 3px ${theme.accent}22` : "0 1px 2px rgba(15, 23, 42, 0.04)",
          transition: "all 0.16s ease",
          opacity: disabled ? 0.68 : 1,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0, flex: 1 }}>
          <span
            style={{
              width: "26px",
              height: "26px",
              borderRadius: "8px",
              background: disabled ? "#E2E8F0" : theme.lightBg,
              color: disabled ? "#64748B" : theme.accent,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {theme.icon}
          </span>

          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              flex: 1,
              color: displayText ? "#0F172A" : "#94A3B8",
            }}
          >
            {loading ? "Loading cities..." : displayText || placeholder}
          </span>

          {selectedBadge && !loading && (
            <span
              style={{
                fontSize: "10.5px",
                fontWeight: 800,
                fontFamily: "monospace",
                padding: "2px 7px",
                borderRadius: "6px",
                background: theme.pillBg,
                color: theme.pillColor,
                flexShrink: 0,
              }}
            >
              {selectedBadge}
            </span>
          )}
        </div>

        <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", flexShrink: 0 }}>
          {value && !disabled && onClear && (
            <button
              type="button"
              title="Clear selection"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
                setOpen(false);
              }}
              style={{
                background: "#FEE2E2",
                border: "none",
                borderRadius: "50%",
                width: "20px",
                height: "20px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "10px",
                fontWeight: 800,
                color: "#DC2626",
                cursor: "pointer",
                padding: 0,
              }}
            >
              ✕
            </button>
          )}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke={open ? theme.accent : "#64748B"}
            strokeWidth="2.5"
            style={{
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.16s ease",
            }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </div>

      {/* Popover */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            right: 0,
            minWidth: "240px",
            zIndex: 1500,
            background: "#FFFFFF",
            borderRadius: "14px",
            border: `1.5px solid ${theme.border}`,
            boxShadow: "0 18px 42px rgba(15, 23, 42, 0.18)",
            overflow: "hidden",
          }}
        >
          {/* Colorful Popover Header */}
          <div
            style={{
              background: theme.gradient,
              padding: "9px 12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              color: "#FFFFFF",
            }}
          >
            <span style={{ fontSize: "11.5px", fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase" }}>
              {headerTitle}
            </span>
            <span
              style={{
                fontSize: "10.5px",
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: "12px",
                background: "rgba(255,255,255,0.22)",
                color: "#FFFFFF",
              }}
            >
              {filtered.length} {filtered.length === 1 ? "option" : "options"}
            </span>
          </div>

          {/* Search Input */}
          <div style={{ padding: "8px 10px", borderBottom: "1px solid #F1F5F9", background: "#F8FAFC" }}>
            <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke={theme.accent}
                strokeWidth="2.3"
                style={{ position: "absolute", left: "10px", pointerEvents: "none" }}
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, filtered.length - 1)));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIndex((prev) => Math.max(prev - 1, 0));
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    if (filtered.length > 0) {
                      const target = filtered[activeIndex] || filtered[0];
                      onSelect(target);
                      setOpen(false);
                      setQuery("");
                    }
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    setOpen(false);
                  }
                }}
                placeholder={searchPlaceholder}
                style={{
                  width: "100%",
                  padding: "7px 28px 7px 32px",
                  borderRadius: "9px",
                  border: `1.5px solid ${theme.border}`,
                  fontSize: "12.5px",
                  outline: "none",
                  boxSizing: "border-box",
                  background: "#FFFFFF",
                  color: "#0F172A",
                }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  style={{
                    position: "absolute",
                    right: "8px",
                    background: "none",
                    border: "none",
                    color: "#94A3B8",
                    fontSize: "12px",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Options List */}
          <div style={{ maxHeight: "235px", overflowY: "auto", padding: "4px" }}>
            {loading ? (
              <div style={{ padding: "18px", fontSize: "12.5px", color: theme.accent, fontWeight: 600, textAlign: "center" }}>
                Loading city dataset...
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: "18px", fontSize: "12.5px", color: "#94A3B8", textAlign: "center" }}>
                {emptyText}
              </div>
            ) : (
              filtered.map((opt, idx) => {
                const isSel =
                  String(opt.value).toLowerCase() === String(value || "").toLowerCase() ||
                  (opt.code && String(opt.code).toLowerCase() === String(value || "").toLowerCase());
                const isHighlighted = idx === activeIndex;
                return (
                  <div
                    key={opt.key || opt.value}
                    onClick={() => {
                      onSelect(opt);
                      setOpen(false);
                      setQuery("");
                    }}
                    style={{
                      padding: "8px 10px",
                      margin: "2px 0",
                      borderRadius: "8px",
                      cursor: "pointer",
                      background: isSel ? theme.lightBg : isHighlighted ? "#EFF6FF" : "transparent",
                      border: isSel ? `1px solid ${theme.border}` : isHighlighted ? `1px solid ${theme.border}66` : "1px solid transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      transition: "background 0.12s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSel) e.currentTarget.style.background = "#F8FAFC";
                    }}
                    onMouseLeave={(e) => {
                      if (!isSel) e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "9px", minWidth: 0, flex: 1 }}>
                      {opt.code && (
                        <span
                          style={{
                            minWidth: "28px",
                            textAlign: "center",
                            fontSize: "10.5px",
                            fontWeight: 800,
                            fontFamily: "monospace",
                            padding: "2px 6px",
                            borderRadius: "6px",
                            background: isSel ? theme.accent : theme.pillBg,
                            color: isSel ? "#FFFFFF" : theme.pillColor,
                            flexShrink: 0,
                          }}
                        >
                          {opt.code}
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: "13px",
                          fontWeight: isSel ? 700 : 500,
                          color: isSel ? theme.accentDark : "#1E293B",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {opt.label}
                      </span>
                    </div>

                    {isSel && (
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 800,
                          color: theme.accent,
                          flexShrink: 0,
                        }}
                      >
                        ✓
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const labelCss = {
  fontSize: "11.5px",
  fontWeight: 700,
  color: "#334155",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  display: "block",
  marginBottom: "6px",
};

/**
 * Reusable Cascading Country -> State -> City Location Dropdown
 * Modern color-coded searchable UI for SureCRM.
 */
export default function LocationDropdown({
  country = "",
  state = "",
  city = "",
  onChange,
  showCountry = true,
  showState = true,
  showCity = true,
  requiredCountry = false,
  requiredState = false,
  requiredCity = false,
  errors = {},
  disabled = false,
  labels = {},
}) {
  const {
    countries,
    states,
    cities,
    selectedCountry,
    selectedState,
    loadingCities,
  } = useLocationData(country, state);

  const countryOptions = useMemo(
    () =>
      countries.map((c) => ({
        key: c.isoCode,
        value: c.name,
        code: c.isoCode,
        label: c.name,
      })),
    [countries]
  );

  const stateOptions = useMemo(
    () =>
      states.map((s) => ({
        key: s.isoCode || s.name,
        value: s.name,
        code: s.isoCode || "",
        label: s.name,
      })),
    [states]
  );

  const cityOptions = useMemo(
    () =>
      cities.map((ct) => ({
        key: ct,
        value: ct,
        label: ct,
      })),
    [cities]
  );

  const countryDisplay = selectedCountry ? selectedCountry.name : country || "";
  const stateDisplay = selectedState ? selectedState.name : state || "";

  const handleCountrySelect = (opt) => {
    onChange?.({
      country: opt.value,
      countryCode: opt.code,
      state: "",
      stateCode: "",
      city: "",
    });
  };

  const handleStateSelect = (opt) => {
    onChange?.({
      country: selectedCountry ? selectedCountry.name : country,
      countryCode: selectedCountry ? selectedCountry.isoCode : "",
      state: opt.value,
      stateCode: opt.code || "",
      city: "",
    });
  };

  const handleCitySelect = (opt) => {
    onChange?.({
      country: selectedCountry ? selectedCountry.name : country,
      countryCode: selectedCountry ? selectedCountry.isoCode : "",
      state: selectedState ? selectedState.name : state,
      stateCode: selectedState ? selectedState.isoCode : "",
      city: opt.value,
    });
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: "14px",
        width: "100%",
      }}
    >
      {showCountry && (
        <div>
          <label style={labelCss}>
            {labels.country || "Country"} {requiredCountry && <span style={{ color: "#DC2626" }}>*</span>}
          </label>
          <SearchableCombo
            themeKey="country"
            headerTitle="Select Country"
            value={country}
            displayText={countryDisplay}
            selectedBadge={selectedCountry?.isoCode}
            options={countryOptions}
            placeholder="Select Country..."
            searchPlaceholder="Search country or ISO code..."
            emptyText="No countries found"
            disabled={disabled}
            error={Boolean(errors.country)}
            onSelect={handleCountrySelect}
            onClear={() =>
              onChange?.({ country: "", countryCode: "", state: "", stateCode: "", city: "" })
            }
          />
          {errors.country && (
            <span style={{ fontSize: "11px", color: "#DC2626", fontWeight: 600, marginTop: "3px", display: "block" }}>
              {errors.country}
            </span>
          )}
        </div>
      )}

      {showState && (
        <div>
          <label style={labelCss}>
            {labels.state || "State / Province"} {requiredState && <span style={{ color: "#DC2626" }}>*</span>}
          </label>
          <SearchableCombo
            themeKey="state"
            headerTitle="Select State / Province"
            value={state}
            displayText={stateDisplay}
            selectedBadge={selectedState?.isoCode}
            options={stateOptions}
            placeholder={
              !selectedCountry
                ? "Select Country first..."
                : states.length === 0
                ? "No states listed"
                : "Select State..."
            }
            searchPlaceholder="Search state / province..."
            emptyText={!selectedCountry ? "Please select a country first" : "No states found"}
            disabled={disabled || !selectedCountry || states.length === 0}
            error={Boolean(errors.state)}
            onSelect={handleStateSelect}
            onClear={() =>
              onChange?.({
                country: selectedCountry ? selectedCountry.name : country,
                countryCode: selectedCountry ? selectedCountry.isoCode : "",
                state: "",
                stateCode: "",
                city: "",
              })
            }
          />
          {errors.state && (
            <span style={{ fontSize: "11px", color: "#DC2626", fontWeight: 600, marginTop: "3px", display: "block" }}>
              {errors.state}
            </span>
          )}
        </div>
      )}

      {showCity && (
        <div>
          <label style={labelCss}>
            {labels.city || "City"} {requiredCity && <span style={{ color: "#DC2626" }}>*</span>}
          </label>
          <SearchableCombo
            themeKey="city"
            headerTitle="Select City"
            value={city}
            displayText={city || ""}
            options={cityOptions}
            placeholder={
              !selectedCountry
                ? "Select Country first..."
                : states.length > 0 && !selectedState
                ? "Select State first..."
                : "Select City..."
            }
            searchPlaceholder="Search city..."
            emptyText={
              states.length > 0 && !selectedState
                ? "Please select a state first"
                : "No cities found"
            }
            disabled={disabled || !selectedCountry || (states.length > 0 && !selectedState)}
            loading={loadingCities}
            error={Boolean(errors.city)}
            onSelect={handleCitySelect}
            onClear={() =>
              onChange?.({
                country: selectedCountry ? selectedCountry.name : country,
                countryCode: selectedCountry ? selectedCountry.isoCode : "",
                state: selectedState ? selectedState.name : state,
                stateCode: selectedState ? selectedState.isoCode : "",
                city: "",
              })
            }
          />
          {errors.city && (
            <span style={{ fontSize: "11px", color: "#DC2626", fontWeight: 600, marginTop: "3px", display: "block" }}>
              {errors.city}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
