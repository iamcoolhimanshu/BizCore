import React, { useState } from "react";
import { Box, TextField, Button, Typography, InputAdornment } from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LockResetIcon from "@mui/icons-material/LockReset";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

import { useNavigate } from "react-router-dom";
import API from "../api/api";
import AuthSplitShell, { AuthLoadingDots } from "./AuthSplitShell";
import { AUTH_FIELD_SX, AUTH_PRIMARY_BTN_SX } from "./authTheme";

const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [snack, setSnack] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateEmail = (val) => {
    if (!val.trim()) return "Email is required";
    if (!isValidEmail(val.trim())) return "Please enter a valid email address (e.g. user@example.com)";
    return "";
  };

  const handleBlur = () => setEmailErr(validateEmail(email));

  const handleSubmit = async () => {
    if (loading) return;
    const err = validateEmail(email);
    setEmailErr(err);
    if (err) {
      setError(err);
      setSnack(true);
      return;
    }

    setLoading(true);
    try {
      await API.post("/token/forgot-password", { email: email.trim() });
      setError("");
      setSuccess(true);
      setSnack(true);
    } catch (e) {
      const status = e?.response?.status;
      if (status === 400) {
        setError("No account found with this email address. Please check and try again.");
      } else {
        setError("Unable to send reset email. Please try again later.");
      }
      setSnack(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitShell
      headlineStart="Recover your access"
      headlineAccent="securely."
      subtitle="Enter your registered workspace email and we will send an encrypted time-limited password reset link straight to your inbox."
      pills={["15-Min Expiry Link", "Encrypted Token", "Account Protected"]}
      snackOpen={snack}
      onSnackClose={() => setSnack(false)}
      snackSeverity={error ? "error" : "success"}
      snackMessage={error ? error : "Reset link sent! Check your email inbox."}
      snackDuration={3000}
    >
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
              bgcolor: "#f0f9ff",
              border: "1px solid #bae6fd",
              mb: 2,
            }}
          >
            <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#0284c7" }} />
            <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#0284c7" }}>
              Account Recovery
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
            Forgot password?
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: "0.92rem", lineHeight: 1.6 }}>
            No worries! Enter your registered email and we&apos;ll send you a reset link.
          </Typography>
        </Box>

        {!success ? (
          <>
            <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.7 }}>
              Email address <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
            </Typography>
            <TextField
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailErr("");
              }}
              onBlur={handleBlur}
              fullWidth
              variant="outlined"
              type="email"
              error={!!emailErr}
              helperText={emailErr}
              sx={{ ...AUTH_FIELD_SX(!!emailErr), mb: emailErr ? 1 : 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{ color: emailErr ? "#ef4444" : "#94a3b8", fontSize: 20 }} />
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
              {loading ? <AuthLoadingDots label="Sending reset link" /> : "Send Reset Link"}
            </Button>
          </>
        ) : (
          <Box sx={{ textAlign: "center", py: 1 }}>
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
            <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: "#065f46", mb: 0.8 }}>
              Reset link sent successfully
            </Typography>
            <Typography sx={{ fontSize: "0.88rem", color: "#475569", lineHeight: 1.65, mb: 2.5 }}>
              Check your inbox at{" "}
              <Box component="span" sx={{ fontWeight: 700, color: "#2563eb" }}>
                {email}
              </Box>
              . The link will expire in 15 minutes.
            </Typography>
            <Button
              variant="outlined"
              fullWidth
              type="button"
              onClick={() => {
                setSuccess(false);
                setError("");
              }}
              sx={{
                borderRadius: "999px",
                py: 1.2,
                textTransform: "none",
                fontWeight: 600,
                borderColor: "#cbd5e1",
                color: "#334155",
                "&:hover": { borderColor: "#2563eb", background: "#f8fbff", color: "#2563eb" },
              }}
            >
              Try another email or resend
            </Button>
          </Box>
        )}

        <Box sx={{ mt: 2.8, pt: 2.2, borderTop: "1px solid #f1f5f9", textAlign: "center" }}>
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
    </AuthSplitShell>
  );
}
