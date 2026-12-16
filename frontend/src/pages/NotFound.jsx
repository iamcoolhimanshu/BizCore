import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Typography, Button, LinearProgress } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import HomeIcon from "@mui/icons-material/Home";

const REDIRECT_DELAY = 5; 

export default function NotFound() {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(REDIRECT_DELAY);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          navigate("/login", { replace: true });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [navigate]);

  const progress = ((REDIRECT_DELAY - countdown) / REDIRECT_DELAY) * 100;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(-45deg, #f8faff, #f0f4ff, #f0f9ff, #f0fdf4)",
        backgroundSize: "400% 400%",
        animation: "gradientBG 20s ease infinite",
        "@keyframes gradientBG": {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        p: 4,
        textAlign: "center",
      }}
    >
      {/* Icon */}
      <Box
        sx={{
          width: 120,
          height: 120,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #6a5af9 0%, #8f6ed5 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 20px 60px rgba(106,90,249,0.35)",
          mb: 4,
          animation: "pulse 2s ease-in-out infinite",
          "@keyframes pulse": {
            "0%, 100%": { transform: "scale(1)" },
            "50%": { transform: "scale(1.05)" },
          },
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 56, color: "#fff" }} />
      </Box>

      {/* 404 */}
      <Typography
        sx={{
          fontSize: { xs: 80, md: 120 },
          fontWeight: 900,
          lineHeight: 1,
          background: "linear-gradient(135deg, #6a5af9 0%, #8f6ed5 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          mb: 1,
          letterSpacing: -4,
        }}
      >
        404
      </Typography>

      <Typography variant="h5" sx={{ fontWeight: 700, color: "#1a1a2e", mb: 1.5 }}>
        Page Not Found
      </Typography>

      <Typography sx={{ color: "#6b7280", maxWidth: 400, mb: 4, lineHeight: 1.7 }}>
        The page you're looking for doesn't exist or has been moved. You'll be
        redirected to the login page automatically.
      </Typography>

      {/* Countdown progress */}
      <Box sx={{ width: "100%", maxWidth: 360, mb: 1 }}>
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{
            height: 6,
            borderRadius: 3,
            backgroundColor: "rgba(106,90,249,0.15)",
            "& .MuiLinearProgress-bar": {
              background: "linear-gradient(90deg, #6a5af9, #8f6ed5)",
              borderRadius: 3,
            },
          }}
        />
      </Box>

      <Typography sx={{ color: "#9ca3af", fontSize: 13, mb: 4 }}>
        Redirecting to login in <strong style={{ color: "#6a5af9" }}>{countdown}s</strong>
      </Typography>

      {/* Manual redirect button */}
      <Button
        variant="contained"
        startIcon={<HomeIcon />}
        onClick={() => navigate("/login", { replace: true })}
        sx={{
          background: "linear-gradient(135deg, #6a5af9 0%, #8f6ed5 100%)",
          borderRadius: 2.5,
          px: 4,
          py: 1.5,
          fontWeight: 600,
          fontSize: 15,
          textTransform: "none",
          boxShadow: "0 8px 24px rgba(106,90,249,0.35)",
          "&:hover": {
            background: "linear-gradient(135deg, #5a4ae8 0%, #7f5ec5 100%)",
            boxShadow: "0 12px 32px rgba(106,90,249,0.45)",
            transform: "translateY(-1px)",
          },
          transition: "all 0.2s",
        }}
      >
        Go to Login
      </Button>
    </Box>
  );
}
