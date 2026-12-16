import React from "react";
import { Box, Typography } from "@mui/material";

export function BizCoreMark({ size = 34, radius = "8px" }) {
  return (
    <Box
      component="img"
      src="/logo.png"
      alt="BizCore"
      sx={{
        width: size,
        height: size,
        borderRadius: radius,
        objectFit: "contain",
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}

export function BizCoreWordmark({ fontSize = 19, showTagline = false }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
      <Typography
        sx={{
          fontWeight: 800,
          fontSize,
          letterSpacing: "-0.03em",
          color: "#0f172a",
          lineHeight: 1.05,
        }}
      >
        Biz
        <Box
          component="span"
          sx={{
            background: "linear-gradient(90deg, #059669 0%, #4F46E5 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Core
        </Box>
      </Typography>
      {showTagline && (
        <Typography
          sx={{
            fontSize: "9.5px",
            fontWeight: 600,
            letterSpacing: "0.04em",
            color: "#64748b",
            mt: 0.25,
          }}
        >
          Centralized Business Platform
        </Typography>
      )}
    </Box>
  );
}
