import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  IconButton,
  Divider,
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/api";
import environment from "../config/environment";
import { clearAuthStorage, setAuthItem } from "./authUtils";
import AuthSplitShell, { AuthLoadingDots } from "./AuthSplitShell";
import { AUTH_FIELD_SX, AUTH_PRIMARY_BTN_SX, AUTH_SOCIAL_BTN_SX } from "./authTheme";

const AUTH_BASE = environment.backendUrl;
const handleGoogleLogin = () => { window.location.href = `${AUTH_BASE}/auth/google`; };
const handleGithubLogin = () => { window.location.href = `${AUTH_BASE}/auth/github`; };

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ username: "", password: "" });
  const [snack, setSnack] = useState(false);
  const [fieldErr, setFieldErr] = useState({ username: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState(() => {
    const params = new URLSearchParams(location.search);
    return params.get("error") === "oauth_failed"
      ? "GitHub/Google sign-in failed. Please try again or use email login."
      : "";
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErr((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (!value.trim()) {
      setFieldErr((prev) => ({
        ...prev,
        [name]: name === "username" ? "Email is required" : "Password is required",
      }));
    }
  };

  const handleLogin = async () => {
    if (submitting) return;
    const errs = {
      username: !form.username.trim() ? "Email is required" : "",
      password: !form.password ? "Password is required" : "",
    };
    setFieldErr(errs);
    if (errs.username || errs.password) {
      setError("Please fill in all required fields");
      setSnack(true);
      return;
    }
    setSubmitting(true);
    try {
      const res = await API.post("/token/session", {
        email: form.username,
        password: form.password,
      });
      const item = res.data.item;

      clearAuthStorage();

      setAuthItem("token", item.token);
      if (item.userId) setAuthItem("userId", String(item.userId));
      const isAccountIdSA = !item.accountId || String(item.accountId) === "0";
      if (item.accountId && !isAccountIdSA) setAuthItem("accountId", String(item.accountId));
      if (item.fullname) setAuthItem("fullname", item.fullname);
      if (item.email) setAuthItem("email", item.email);
      if (item.shortName) setAuthItem("shortName", item.shortName);
      const userEmail = (item.email || form.username || "").trim().toLowerCase();
      const isHimanshuAdmin = userEmail === "himanshu@dekatc.com";
      const rawRoleName = (item.roleName || "").trim();
      const isRis =
        !isHimanshuAdmin &&
        (userEmail.endsWith("@dekatc.com") || rawRoleName.toUpperCase() === "RIS_USERS");
      const isSA = !isRis && !isHimanshuAdmin && (!!item.superAdmin || String(item.accountId) === "0");
      const isUserRole =
        rawRoleName &&
        rawRoleName.toLowerCase() !== "admin" &&
        rawRoleName.toLowerCase() !== "super admin";
      const isAdminAccount = !isSA && !isRis && String(item.accountId) === "1" && !isUserRole;
      if (isHimanshuAdmin) {
        setAuthItem("roleName", "Admin");
      } else if (isRis) {
        setAuthItem("roleName", "RIS_USERS");
      } else if (isSA) {
        setAuthItem("roleName", "Super Admin");
      } else if (isAdminAccount) {
        setAuthItem("roleName", "Admin");
      } else {
        setAuthItem("roleName", rawRoleName || "User");
      }
      if (item.companyName) setAuthItem("orgName", item.companyName);
      else if (item.workspace) setAuthItem("orgName", item.workspace);
      if (isHimanshuAdmin) {
        setAuthItem("roles", JSON.stringify(["ROLE_ADMIN", "ADMIN"]));
      } else if (isRis) {
        setAuthItem("roles", JSON.stringify(["ROLE_RIS_USERS", "RIS_USERS"]));
      } else if (item.roles && item.roles.length > 0) {
        setAuthItem("roles", JSON.stringify(item.roles));
      }
      setAuthItem("isSuperAdmin", String(isSA));
      if (isRis) {
        setAuthItem("orgType", "HRMS");
      } else if (item.orgType) {
        setAuthItem("orgType", item.orgType);
      } else {
        try {
          const orgRes = await API.get("/api/organizations");
          const orgList = orgRes.data || [];
          const matchedOrg = isSA
            ? orgList.find((o) => o.org_type) || orgList[0]
            : orgList.find((o) => String(o.account_id) === String(item.accountId));
          if (matchedOrg?.org_type) {
            setAuthItem("orgType", matchedOrg.org_type);
          } else {
            setAuthItem("orgType", "");
          }
        } catch {
          setAuthItem("orgType", "");
        }
      }
      window.dispatchEvent(new Event("orgTypeChanged"));
      window.dispatchEvent(new Event("menuAccessUpdated"));
      setError("");
      navigate("/all-menus", { replace: true });
    } catch {
      clearAuthStorage();
      setError("Invalid username or password. Please try again.");
      setSnack(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell
      headlineStart="One sign-in for your"
      headlineAccent="centralized platform."
      subtitle="Manage Enterprise Sales pipelines, Retail POS & Customer 360, and omnichannel Marketing in one unified workspace."
      snackOpen={snack}
      onSnackClose={() => setSnack(false)}
      snackSeverity={error ? "error" : "success"}
      snackMessage={error ? error : "Login successful — redirecting..."}
    >
      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          handleLogin();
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
            bgcolor: "#eff6ff",
            border: "1px solid #dbeafe",
            mb: 1.6,
          }}
        >
          <Box sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: "#059669" }} />
          <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: "#059669" }}>
            Workspace Sign In
          </Typography>
        </Box>

        <Typography
          sx={{
            fontWeight: 800,
            fontSize: "1.85rem",
            color: "#0f172a",
            mb: 0.5,
            letterSpacing: "-0.025em",
          }}
        >
          Welcome back
        </Typography>
        <Typography sx={{ color: "#64748b", fontSize: "0.93rem", mb: 3 }}>
          Sign in to your BizCore account to continue
        </Typography>

        <Box sx={{ display: "flex", gap: 1.5, mb: 2.8 }}>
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

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5 }}>
          <Divider sx={{ flex: 1, borderColor: "#e2e8f0" }} />
          <Typography sx={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500, whiteSpace: "nowrap" }}>
            or sign in with Email
          </Typography>
          <Divider sx={{ flex: 1, borderColor: "#e2e8f0" }} />
        </Box>

        <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155", mb: 0.7 }}>
          Email <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
        </Typography>
        <TextField
          name="username"
          placeholder="Enter your email"
          value={form.username}
          onChange={handleChange}
          onBlur={handleBlur}
          fullWidth
          variant="outlined"
          error={!!fieldErr.username}
          helperText={fieldErr.username}
          sx={AUTH_FIELD_SX(!!fieldErr.username)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <PersonIcon sx={{ color: fieldErr.username ? "#ef4444" : "#94a3b8", fontSize: 20 }} />
              </InputAdornment>
            ),
          }}
          FormHelperTextProps={{ sx: { color: "#ef4444", fontSize: "0.78rem", ml: 0, mt: 0.3 } }}
        />

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.7 }}>
          <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#334155" }}>
            Password <Box component="span" sx={{ color: "#ef4444" }}>*</Box>
          </Typography>
          <Typography
            sx={{
              fontSize: "0.8rem",
              fontWeight: 600,
              color: "#059669",
              cursor: "pointer",
              "&:hover": { textDecoration: "underline" },
            }}
            onClick={() => navigate("/forgot-password")}
          >
            Forgot password?
          </Typography>
        </Box>
        <TextField
          name="password"
          placeholder="Enter your password"
          type={show ? "text" : "password"}
          value={form.password}
          onChange={handleChange}
          onBlur={handleBlur}
          fullWidth
          variant="outlined"
          error={!!fieldErr.password}
          helperText={fieldErr.password}
          sx={AUTH_FIELD_SX(!!fieldErr.password)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <LockIcon sx={{ color: fieldErr.password ? "#ef4444" : "#94a3b8", fontSize: 20 }} />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShow(!show)} edge="end" size="small" type="button">
                  {show ? (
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

        <FormControlLabel
          control={
            <Checkbox
              size="small"
              sx={{ color: "#cbd5e1", "&.Mui-checked": { color: "#059669" } }}
            />
          }
          label={
            <Typography sx={{ fontSize: "0.84rem", color: "#64748b" }}>
              Keep me signed in for 30 days
            </Typography>
          }
          sx={{ mb: 2.5, mt: 0.5 }}
        />

        <Button
          variant="contained"
          fullWidth
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          sx={AUTH_PRIMARY_BTN_SX}
        >
          {submitting ? <AuthLoadingDots label="Signing in" /> : "Sign In"}
        </Button>

        <Box sx={{ mt: 2.8, pt: 2.2, borderTop: "1px solid #f1f5f9", textAlign: "center" }}>
          <Typography sx={{ fontSize: "0.875rem", color: "#64748b" }}>
            Don&apos;t have an account?{" "}
            <Box
              component="span"
              sx={{
                color: "#059669",
                fontWeight: 700,
                cursor: "pointer",
                "&:hover": { textDecoration: "underline" },
              }}
              onClick={() => navigate("/register")}
            >
              Create a free account
            </Box>
          </Typography>
        </Box>
      </Box>
    </AuthSplitShell>
  );
}
