import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  InputAdornment,
  IconButton,
  Divider,
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import { useNavigate } from "react-router-dom";
import API from "../api/api";
import environment from "../config/environment";
import AuthSplitShell, { AuthLoadingDots, PasswordStrengthMeter } from "./AuthSplitShell";
import { AUTH_FIELD_SX, AUTH_PRIMARY_BTN_SX, AUTH_SOCIAL_BTN_SX, pwChecksFor } from "./authTheme";

const AUTH_BASE = environment.backendUrl;
const handleGoogleLogin = () => { window.location.href = `${AUTH_BASE}/auth/google`; };
const handleGithubLogin = () => { window.location.href = `${AUTH_BASE}/auth/github`; };

const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const validateField = (name, value, form) => {
  if (name === "first_name") {
    if (!value.trim()) return "First name is required";
  }
  if (name === "email") {
    if (!value.trim()) return "Email is required";
    if (!isValidEmail(value.trim())) return "Please enter a valid email (e.g. user@example.com)";
  }
  if (name === "new_password") {
    if (!value) return "Password is required";
    const c = pwChecksFor(value);
    if (!c.length) return "Password must be at least 8 characters";
    if (!c.uppercase) return "Add at least one uppercase letter (A-Z)";
    if (!c.lowercase) return "Add at least one lowercase letter (a-z)";
    if (!c.number) return "Add at least one number (0-9)";
    if (!c.special) return "Add at least one special character (!@#$%…)";
  }
  if (name === "confirm_password") {
    if (!value) return "Please confirm your password";
    if (value !== form.new_password) return "Passwords do not match";
  }
  return "";
};

const INIT_FORM = { first_name: "", last_name: "", email: "", new_password: "", confirm_password: "" };
const INIT_ERRORS = { first_name: "", email: "", new_password: "", confirm_password: "" };

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INIT_FORM);
  const [show, setShow] = useState(false);
  const [snack, setSnack] = useState(false);
  const [error, setError] = useState("");
  const [fieldErr, setFieldErr] = useState(INIT_ERRORS);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setFieldErr((prev) => ({ ...prev, [name]: "" }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setFieldErr((prev) => ({ ...prev, [name]: validateField(name, value, form) }));
  };

  const handleRegister = async () => {
    if (submitting) return;
    const errs = {
      first_name: validateField("first_name", form.first_name, form),
      email: validateField("email", form.email, form),
      new_password: validateField("new_password", form.new_password, form),
      confirm_password: validateField("confirm_password", form.confirm_password, form),
    };
    setFieldErr(errs);

    if (Object.values(errs).some(Boolean)) {
      setError("Please fix the errors above before continuing.");
      setSnack(true);
      return;
    }

    setSubmitting(true);
    try {
      await API.post("/api/addOneAppUserCustom", {
        username: form.email,
        fullName: (form.first_name + " " + (form.last_name || "")).trim(),
        email: form.email,
        password: form.new_password,
      });
      setError("");
      setSnack(true);
      setTimeout(() => navigate("/login", { replace: true }), 2000);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data || "";
      if (typeof msg === "string" && msg.toLowerCase().includes("email")) {
        setError("This email is already registered. Please login or use a different email.");
      } else {
        setError("Registration failed. Please try again.");
      }
      setSnack(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell
      headlineStart="Launch your workspace"
      headlineAccent="in minutes."
      subtitle="Set up your organization account to activate Enterprise Sales, Retail Sales & POS, and Marketing automation."
      pills={["3 Unified Suites", "Role & Menu RBAC", "20 Languages"]}
      snackOpen={snack}
      onSnackClose={() => setSnack(false)}
      snackSeverity={error ? "error" : "success"}
      snackMessage={error ? error : "Account created successfully! Redirecting to login..."}
      snackDuration={2200}
    >
      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          handleRegister();
        }}
      >
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.8,
            px: 1.5,
            py: 0.45,
            borderRadius: 999,
            bgcolor: "#f5f3ff",
            border: "1px solid #ddd6fe",
            mb: 1.4,
          }}
        >
          <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#7c3aed" }} />
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#7c3aed" }}>
            Create Organization Account
          </Typography>
        </Box>

        <Typography
          sx={{
            fontWeight: 800,
            fontSize: "1.8rem",
            color: "#0f172a",
            mb: 0.4,
            letterSpacing: "-0.025em",
          }}
        >
          Create your account
        </Typography>
        <Typography sx={{ color: "#64748b", fontSize: "0.92rem", mb: 2.5 }}>
          Get started for free — set up your BizCore workspace
        </Typography>

        <Box sx={{ display: "flex", gap: 1.5, mb: 2.2 }}>
          <Button
            fullWidth
            variant="outlined"
            type="button"
            onClick={handleGoogleLogin}
            startIcon={
              <Box
                component="img"
                src="https://www.svgrepo.com/show/475656/google-color.svg"
                sx={{ width: 18, height: 18 }}
              />
            }
            sx={AUTH_SOCIAL_BTN_SX}
          >
            Google
          </Button>
          <Button
            fullWidth
            variant="outlined"
            type="button"
            onClick={handleGithubLogin}
            startIcon={
              <Box component="svg" viewBox="0 0 24 24" sx={{ width: 18, height: 18, fill: "#0f172a" }}>
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </Box>
            }
            sx={{
              ...AUTH_SOCIAL_BTN_SX,
              "&:hover": {
                borderColor: "#94a3b8",
                background: "#f8fafc",
                boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
              },
            }}
          >
            GitHub
          </Button>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.2 }}>
          <Divider sx={{ flex: 1, borderColor: "#e2e8f0" }} />
          <Typography sx={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, whiteSpace: "nowrap" }}>
            or sign up with email
          </Typography>
          <Divider sx={{ flex: 1, borderColor: "#e2e8f0" }} />
        </Box>

        {/* 2-Column First Name + Last Name Grid */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            gap: 1.5,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.6 }}>
              First Name <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
            </Typography>
            <TextField
              name="first_name"
              placeholder="First name"
              value={form.first_name}
              onChange={handleChange}
              onBlur={handleBlur}
              fullWidth
              variant="outlined"
              error={!!fieldErr.first_name}
              helperText={fieldErr.first_name}
              sx={AUTH_FIELD_SX(!!fieldErr.first_name)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon sx={{ color: fieldErr.first_name ? "#ef4444" : "#94a3b8", fontSize: 19 }} />
                  </InputAdornment>
                ),
              }}
              FormHelperTextProps={{ sx: { color: "#ef4444", fontSize: "0.75rem", ml: 0, mt: 0.3 } }}
            />
          </Box>

          <Box>
            <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.6 }}>
              Last Name
            </Typography>
            <TextField
              name="last_name"
              placeholder="Last name (optional)"
              value={form.last_name}
              onChange={handleChange}
              fullWidth
              variant="outlined"
              sx={AUTH_FIELD_SX(false)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon sx={{ color: "#94a3b8", fontSize: 19 }} />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </Box>

        <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.6 }}>
          Email address <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
        </Typography>
        <TextField
          name="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          onBlur={handleBlur}
          fullWidth
          variant="outlined"
          type="email"
          error={!!fieldErr.email}
          helperText={fieldErr.email}
          sx={AUTH_FIELD_SX(!!fieldErr.email)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <EmailIcon sx={{ color: fieldErr.email ? "#ef4444" : "#94a3b8", fontSize: 19 }} />
              </InputAdornment>
            ),
          }}
          FormHelperTextProps={{ sx: { color: "#ef4444", fontSize: "0.78rem", ml: 0, mt: 0.3 } }}
        />

        <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.6 }}>
          Password <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
        </Typography>
        <TextField
          name="new_password"
          placeholder="Min 8 chars: A-Z, a-z, 0-9, !@#$"
          type={show ? "text" : "password"}
          value={form.new_password}
          onChange={handleChange}
          onBlur={handleBlur}
          fullWidth
          variant="outlined"
          error={!!fieldErr.new_password}
          helperText={fieldErr.new_password}
          sx={{
            ...AUTH_FIELD_SX(!!fieldErr.new_password),
            mb: fieldErr.new_password || form.new_password ? 0.8 : 2,
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LockIcon sx={{ color: fieldErr.new_password ? "#ef4444" : "#94a3b8", fontSize: 19 }} />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShow(!show)} edge="end" size="small" type="button">
                  {show ? (
                    <VisibilityOff sx={{ fontSize: 19, color: "#94a3b8" }} />
                  ) : (
                    <Visibility sx={{ fontSize: 19, color: "#94a3b8" }} />
                  )}
                </IconButton>
              </InputAdornment>
            ),
          }}
          FormHelperTextProps={{ sx: { color: "#ef4444", fontSize: "0.78rem", ml: 0, mt: 0.3 } }}
        />

        <PasswordStrengthMeter password={form.new_password} mt={fieldErr.new_password ? 0.8 : 0.4} />

        <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.6 }}>
          Confirm password <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
        </Typography>
        <TextField
          name="confirm_password"
          placeholder="Re-enter your password"
          type="password"
          value={form.confirm_password}
          onChange={handleChange}
          onBlur={handleBlur}
          fullWidth
          variant="outlined"
          error={!!fieldErr.confirm_password}
          helperText={fieldErr.confirm_password}
          sx={{ ...AUTH_FIELD_SX(!!fieldErr.confirm_password), mb: fieldErr.confirm_password ? 1 : 2.5 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LockIcon sx={{ color: fieldErr.confirm_password ? "#ef4444" : "#94a3b8", fontSize: 19 }} />
              </InputAdornment>
            ),
          }}
          FormHelperTextProps={{ sx: { color: "#ef4444", fontSize: "0.78rem", ml: 0, mt: 0.3 } }}
        />

        <Button
          variant="contained"
          fullWidth
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          sx={AUTH_PRIMARY_BTN_SX}
        >
          {submitting ? <AuthLoadingDots label="Creating account" /> : "Create Account"}
        </Button>

        <Typography sx={{ mt: 1.6, fontSize: "0.74rem", color: "#94a3b8", textAlign: "center", lineHeight: 1.55 }}>
          By creating an account, you agree to BizCore&apos;s{" "}
          <Box component="span" sx={{ color: "#059669", fontWeight: 600 }}>Terms of Service</Box>{" "}and{" "}
          <Box component="span" sx={{ color: "#059669", fontWeight: 600 }}>Privacy Policy</Box>
        </Typography>

        <Box sx={{ mt: 2.2, pt: 2, borderTop: "1px solid #f1f5f9", textAlign: "center" }}>
          <Typography sx={{ fontSize: "0.875rem", color: "#64748b" }}>
            Already have an account?{" "}
            <Box
              component="span"
              sx={{
                color: "#2563eb",
                fontWeight: 700,
                cursor: "pointer",
                "&:hover": { textDecoration: "underline" },
              }}
              onClick={() => navigate("/login")}
            >
              Sign in
            </Box>
          </Typography>
        </Box>
      </Box>
    </AuthSplitShell>
  );
}
