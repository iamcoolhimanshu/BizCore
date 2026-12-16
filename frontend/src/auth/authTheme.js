// Shared styling tokens, password checks, and CSS for BizCore Auth views.

export const AUTH_FIELD_SX = (hasError) => ({
  mb: hasError ? 0.5 : 2,
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    background: "#f8fafc",
    fontSize: "0.93rem",
    transition: "background-color 0.18s ease, box-shadow 0.18s ease",
    "& fieldset": { borderColor: hasError ? "#ef4444" : "#e2e8f0" },
    "&:hover fieldset": { borderColor: hasError ? "#ef4444" : "#6ee7b7" },
    "&.Mui-focused": {
      background: "#ffffff",
      boxShadow: hasError
        ? "0 0 0 3px rgba(239, 68, 68, 0.12)"
        : "0 0 0 3px rgba(5, 150, 105, 0.14)",
    },
    "&.Mui-focused fieldset": {
      borderColor: hasError ? "#ef4444" : "#059669",
      borderWidth: "1.5px",
    },
  },
});

export const AUTH_PRIMARY_BTN_SX = {
  py: 1.45,
  borderRadius: "999px",
  fontWeight: 700,
  fontSize: "0.95rem",
  letterSpacing: "0.2px",
  textTransform: "none",
  background: "linear-gradient(135deg, #059669 0%, #0891b2 55%, #4f46e5 100%)",
  boxShadow: "0 12px 28px -10px rgba(37, 99, 235, 0.52)",
  "&:hover": {
    background: "linear-gradient(135deg, #047857 0%, #0e7490 55%, #4338ca 100%)",
    boxShadow: "0 16px 32px -10px rgba(79, 70, 229, 0.58)",
    transform: "translateY(-1px)",
  },
  "&.Mui-disabled": {
    background: "linear-gradient(135deg, #059669 0%, #0891b2 55%, #4f46e5 100%)",
    color: "#ffffff",
    opacity: 0.85,
  },
  transition: "all 0.2s ease",
};

export const AUTH_SOCIAL_BTN_SX = {
  borderRadius: "12px",
  py: 1.2,
  textTransform: "none",
  fontWeight: 600,
  fontSize: "0.875rem",
  color: "#334155",
  borderColor: "#e2e8f0",
  background: "#ffffff",
  "&:hover": {
    borderColor: "#6ee7b7",
    background: "#f0fdf9",
    boxShadow: "0 4px 12px rgba(37, 99, 235, 0.12)",
  },
  transition: "all 0.2s",
};

export const pwChecksFor = (pw) => ({
  length: pw.length >= 8,
  uppercase: /[A-Z]/.test(pw),
  lowercase: /[a-z]/.test(pw),
  number: /[0-9]/.test(pw),
  special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pw),
});

export const getPasswordChecks = (pw) => {
  const c = pwChecksFor(pw);
  const items = [
    { label: "8+", ok: c.length },
    { label: "A-Z", ok: c.uppercase },
    { label: "a-z", ok: c.lowercase },
    { label: "0-9", ok: c.number },
    { label: "!@#", ok: c.special },
  ];
  const passed = items.filter((item) => item.ok).length;
  const strength =
    passed <= 2
      ? { label: "Weak", color: "#ef4444" }
      : passed <= 3
        ? { label: "Fair", color: "#f59e0b" }
        : passed === 4
          ? { label: "Good", color: "#3b82f6" }
          : { label: "Strong", color: "#10b981" };
  return { items, passed, strength };
};

export const AUTH_SHARED_CSS = `
  .sc-auth-root {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    min-height: 100vh;
    width: 100%;
    background: #ffffff;
    color: #0f172a;
    -webkit-font-smoothing: antialiased;
  }

  .sc-auth-stage {
    background:
      radial-gradient(62% 70% at 14% 16%, rgba(167, 243, 208, 0.8) 0%, transparent 65%),
      radial-gradient(56% 62% at 86% 18%, rgba(165, 243, 252, 0.85) 0%, transparent 65%),
      radial-gradient(55% 58% at 52% 52%, rgba(199, 210, 254, 0.72) 0%, transparent 70%),
      radial-gradient(48% 48% at 78% 82%, rgba(153, 246, 228, 0.5) 0%, transparent 65%),
      radial-gradient(45% 45% at 22% 84%, rgba(224, 231, 255, 0.55) 0%, transparent 65%),
      linear-gradient(155deg, #ecfdf5 0%, #ecfeff 48%, #eef2ff 100%);
  }

  .sc-auth-lang .als-btn {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    color: #0f172a;
    border-radius: 999px;
    padding: 6px 12px;
  }

  .sc-auth-lang .als-btn:hover,
  .sc-auth-lang .als-btn.open {
    background: #eff6ff;
    border-color: #bfdbfe;
  }

  @keyframes scAuthFloatSlow {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-7px); }
  }

  @keyframes scAuthFloatAlt {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(6px); }
  }

  @keyframes scAuthDash {
    to { stroke-dashoffset: -28; }
  }

  @keyframes scRingBreathe {
    0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.7; }
    50% { transform: translate(-50%, -50%) scale(1.06); opacity: 1; }
  }

  @keyframes scRingSpin {
    from { transform: translate(-50%, -50%) rotate(0deg); }
    to { transform: translate(-50%, -50%) rotate(360deg); }
  }

  @keyframes sureBtnDotPulse {
    0%, 80%, 100% {
      transform: translateY(0) scale(0.82);
      opacity: 0.55;
    }
    40% {
      transform: translateY(-4px) scale(1.1);
      opacity: 1;
    }
  }

  .sc-float-top { animation: scAuthFloatSlow 6s ease-in-out infinite; }
  .sc-float-bottom { animation: scAuthFloatAlt 7s ease-in-out infinite; }
  .sc-auth-dash { animation: scAuthDash 1.6s linear infinite; }
  .sc-ring-breathe { animation: scRingBreathe 7s ease-in-out infinite; }
  .sc-ring-spin { animation: scRingSpin 60s linear infinite; }

  .sure-btn-dots {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    height: 22px;
  }
  .sure-btn-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #dbeafe;
    box-shadow: 0 0 8px rgba(147, 197, 253, 0.75);
    animation: sureBtnDotPulse 1.05s infinite ease-in-out;
  }
  .sure-btn-dot:nth-child(2) { animation-delay: 0.15s; }
  .sure-btn-dot:nth-child(3) { animation-delay: 0.3s; }

  @media (prefers-reduced-motion: reduce) {
    .sc-float-top,
    .sc-float-bottom,
    .sc-auth-dash,
    .sc-ring-breathe,
    .sc-ring-spin,
    .sure-btn-dot {
      animation: none !important;
      opacity: 0.9;
      transform: none;
    }
  }
`;
