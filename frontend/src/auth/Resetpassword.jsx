import React, { useState } from "react";
import { Box, TextField, Button, Typography, InputAdornment, IconButton } from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LockResetIcon from "@mui/icons-material/LockReset";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import API from "../api/api";
import AuthSplitShell, { AuthLoadingDots, PasswordStrengthMeter } from "./AuthSplitShell";
import { AUTH_FIELD_SX, AUTH_PRIMARY_BTN_SX, pwChecksFor } from "./authTheme";

export default function ResetPassword() {
  const navigate = useNavigate();
  const { token: pathToken } = useParams();
  const [searchParams] = useSearchParams();
  const token = pathToken || searchParams.get("token") || "";

  const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
  const [show, setShow] = useState({ new: false, confirm: false });
  const [errors, setErrors] = useState({ newPassword: "", confirmPassword: "" });
  const [snack, setSnack] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateField = (name, value) => {
    if (name === "newPassword") {
      if (!value) return "Password is required";
      const c = pwChecksFor(value);
      if (!c.length) return "Password must be at least 8 characters";
      if (!c.uppercase) return "Add at least one uppercase letter (A-Z)";
      if (!c.lowercase) return "Add at least one lowercase letter (a-z)";
      if (!c.number) return "Add at least one number (0-9)";
      if (!c.special) return "Add at least one special character (!@#$%…)";
    }
    if (name === "confirmPassword") {
      if (!value) return "Please confirm your password";
      if (value !== form.newPassword) return "Passwords do not match";
    }
    return "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async () => {
    if (loading) return;
    if (!token) {
      setError("Invalid or missing reset token. Please request a new reset link.");
      setSnack(true);
      return;
    }

    const errs = {
      newPassword: validateField("newPassword", form.newPassword),
      confirmPassword: validateField("confirmPassword", form.confirmPassword),
    };
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) {
      setError("Please fix the errors above.");
      setSnack(true);
      return;
    }

    setLoading(true);
    try {
      await API.post(`/token/reset-password/${token}`, {
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      });
      setError("");
      setSuccess(true);
      setSnack(true);
      setTimeout(() => navigate("/login", { replace: true }), 3000);
    } catch (e) {
      const status = e?.response?.status;
      if (status === 400) {
        setError("Reset link has expired or is invalid. Please request a new one.");
      } else {
        setError("Failed to reset password. Please try again.");
      }
      setSnack(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell
      headlineStart="Set a fresh,"
      headlineAccent="strong password."
      subtitle="Choose a strong password with uppercase, lowercase, numbers, and special characters to keep your BizCore workspace protected."
      pills={["Min 8 Characters", "Encrypted Hash", "Instant Access"]}
      showLanguageSwitcher={false}
      snackOpen={snack}
      onSnackClose={() => setSnack(false)}
      snackSeverity={error ? "error" : "success"}
      snackMessage={error ? error : "Password reset successful! Redirecting to login…"}
      snackDuration={3000}
    >
      {!token ? (
        <Box sx={{ textAlign: "center", py: 2 }}>
          <Typography sx={{ fontWeight: 700, fontSize: "1.15rem", color: "#ef4444", mb: 1 }}>
            Invalid Reset Link
          </Typography>
          <Typography sx={{ fontSize: "0.9rem", color: "#64748b", mb: 3 }}>
            This link is missing a reset token. Please request a new password reset.
          </Typography>
          <Button
            variant="contained"
            fullWidth
            onClick={() => navigate("/forgot-password")}
            sx={AUTH_PRIMARY_BTN_SX}
          >
            Request New Link
          </Button>
        </Box>
      ) : success ? (
        <Box sx={{ textAlign: "center", py: 2 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              mx: "auto",
              mb: 2,
              bgcolor: "#ecfdf5",
              border: "2px solid #a7f3d0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CheckCircleOutlineIcon sx={{ fontSize: 32, color: "#059669" }} />
          </Box>
          <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: "#065f46", mb: 1 }}>
            Password reset successfully!
          </Typography>
          <Typography sx={{ fontSize: "0.88rem", color: "#64748b", lineHeight: 1.6 }}>
            Redirecting you to sign in…
          </Typography>
        </Box>
      ) : (
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", mb: 3 }}>
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.8,
                px: 1.5,
                py: 0.45,
                borderRadius: 999,
                bgcolor: "#ecfdf5",
                border: "1px solid #a7f3d0",
                mb: 2,
              }}
            >
              <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#059669" }} />
              <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#059669" }}>
                Password Update
              </Typography>
            </Box>

            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: "16px",
                background: "linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%)",
                border: "1.5px solid #dbeafe",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
              }}
            >
              <LockResetIcon sx={{ fontSize: 30, color: "#2563eb" }} />
            </Box>

            <Typography
              sx={{
                fontWeight: 800,
                fontSize: "1.8rem",
                color: "#0f172a",
                mb: 0.5,
                letterSpacing: "-0.025em",
              }}
            >
              Set new password
            </Typography>
            <Typography sx={{ color: "#64748b", fontSize: "0.9rem", lineHeight: 1.6 }}>
              Must include 8+ chars with uppercase, lowercase, number, and special character.
            </Typography>
          </Box>

          <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.7 }}>
            New password <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
          </Typography>
          <TextField
            name="newPassword"
            placeholder="Enter new password"
            type={show.new ? "text" : "password"}
            value={form.newPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            fullWidth
            variant="outlined"
            error={!!errors.newPassword}
            helperText={errors.newPassword}
            sx={{
              ...AUTH_FIELD_SX(!!errors.newPassword),
              mb: errors.newPassword || form.newPassword ? 0.8 : 2,
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon sx={{ color: errors.newPassword ? "#ef4444" : "#94a3b8", fontSize: 20 }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    type="button"
                    onClick={() => setShow((p) => ({ ...p, new: !p.new }))}
                    edge="end"
                    size="small"
                  >
                    {show.new ? (
                      <VisibilityOff sx={{ fontSize: 20, color: "#94a3b8" }} />
                    ) : (
                      <Visibility sx={{ fontSize: 20, color: "#94a3b8" }} />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            FormHelperTextProps={{ sx: { color: "#ef4444", fontSize: "0.78rem", ml: 0, mt: 0.3 } }}
          />

          <PasswordStrengthMeter password={form.newPassword} mt={errors.newPassword ? 0.8 : 0.4} />

          <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.7 }}>
            Confirm password <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
          </Typography>
          <TextField
            name="confirmPassword"
            placeholder="Re-enter new password"
            type={show.confirm ? "text" : "password"}
            value={form.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            fullWidth
            variant="outlined"
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword}
            sx={{ ...AUTH_FIELD_SX(!!errors.confirmPassword), mb: errors.confirmPassword ? 1 : 3 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon sx={{ color: errors.confirmPassword ? "#ef4444" : "#94a3b8", fontSize: 20 }} />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    type="button"
                    onClick={() => setShow((p) => ({ ...p, confirm: !p.confirm }))}
                    edge="end"
                    size="small"
                  >
                    {show.confirm ? (
                      <VisibilityOff sx={{ fontSize: 20, color: "#94a3b8" }} />
                    ) : (
                      <Visibility sx={{ fontSize: 20, color: "#94a3b8" }} />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            FormHelperTextProps={{ sx: { color: "#ef4444", fontSize: "0.78rem", ml: 0, mt: 0.3 } }}
          />

          <Button
            variant="contained"
            fullWidth
            type="submit"
            disabled={loading}
            aria-busy={loading}
            sx={AUTH_PRIMARY_BTN_SX}
          >
            {loading ? <AuthLoadingDots label="Resetting password" /> : "Reset Password"}
          </Button>

          <Box sx={{ mt: 2.5, pt: 2.2, borderTop: "1px solid #f1f5f9", textAlign: "center" }}>
            <Button
              type="button"
              startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
              onClick={() => navigate("/login")}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: "0.875rem",
                color: "#2563eb",
                borderRadius: 999,
                px: 2,
                "&:hover": { background: "#eff6ff" },
              }}
            >
              Back to Sign In
            </Button>
          </Box>
        </Box>
      )}
    </AuthSplitShell>
  );
}
