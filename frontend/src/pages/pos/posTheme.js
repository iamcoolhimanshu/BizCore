// Design tokens for POS Terminal
export const POS_THEME = {
  colors: {
    primary: "#4f46e5",
    primaryHover: "#4338ca",
    primaryLight: "#eef2ff",
    primaryG: "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)",
    accent: "#6366f1",
    accentLight: "#f5f3ff",
    slate: {
      50: "#f8fafc",
      100: "#f1f5f9",
      200: "#e2e8f0",
      300: "#cbd5e1",
      400: "#94a3b8",
      500: "#64748b",
      600: "#475569",
      700: "#334155",
      800: "#1e293b",
      900: "#0f172a",
    },
    success: "#059669",
    successLight: "#ecfdf5",
    successBorder: "#a7f3d0",
    successG: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
    warning: "#d97706",
    warningLight: "#fffbeb",
    warningBorder: "#fde68a",
    danger: "#dc2626",
    dangerLight: "#fef2f2",
    dangerBorder: "#fecaca",
    purple: "#7c3aed",
    purpleLight: "#faf5ff",
    purpleBorder: "#e9d5ff",
  },
  shadows: {
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    card: "0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.04)",
    cardHover: "0 10px 25px -5px rgba(79, 70, 229, 0.1), 0 8px 10px -6px rgba(79, 70, 229, 0.06)",
    panel: "-4px 0 20px rgba(0, 0, 0, 0.03)",
    modal: "0 20px 40px -15px rgba(15, 23, 42, 0.2)",
  },
  radius: {
    xs: "6px",
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "20px",
    full: "9999px",
  },
};

export const formatINR = (val) => {
  const num = Number(val || 0);
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: num % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
};
