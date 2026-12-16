import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, CircularProgress, Typography } from "@mui/material";

export default function OAuthCallback() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  useEffect(() => {
    const token    = params.get("token");
    const email    = params.get("email");
    const fullname = params.get("fullname");

    if (token) {
      localStorage.setItem("token",    token);
      localStorage.setItem("email",    email    || "");
      localStorage.setItem("fullname", decodeURIComponent(fullname || ""));
      localStorage.setItem("roleName", "User");
      navigate("/all-menus", { replace: true });
    } else {
      navigate("/login?error=oauth_failed", { replace: true });
    }
  }, []);

  return (
    <Box sx={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(160deg,#0b1a3b 0%,#162d5e 55%,#1e4db7 100%)",
      gap: 2,
    }}>
      <CircularProgress sx={{ color:"#4f8ef7" }} size={52} thickness={4}/>
      <Typography sx={{ color:"#fff", fontWeight:600, fontSize:"1.05rem", letterSpacing:"0.2px" }}>
        Signing you in...
      </Typography>
      <Typography sx={{ color:"rgba(255,255,255,0.45)", fontSize:"0.82rem" }}>
        Please wait, do not close this tab
      </Typography>
    </Box>
  );
}