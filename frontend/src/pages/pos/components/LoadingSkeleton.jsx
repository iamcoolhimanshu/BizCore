import React from "react";
import { Box, Skeleton } from "@mui/material";
import { POS_THEME } from "../posTheme";

export function ProductSkeletonGrid({ count = 8, gridView = true }) {
  const items = Array.from({ length: count });

  if (!gridView) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, width: "100%" }}>
        {items.map((_, i) => (
          <Box
            key={i}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              p: 1.5,
              background: "#ffffff",
              borderRadius: POS_THEME.radius.md,
              border: `1px solid ${POS_THEME.colors.slate[200]}`,
            }}
          >
            <Skeleton variant="rectangular" width={48} height={48} sx={{ borderRadius: POS_THEME.radius.sm }} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="40%" height={20} />
              <Skeleton variant="text" width="25%" height={16} />
            </Box>
            <Skeleton variant="text" width={70} height={24} />
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(auto-fill, minmax(150px, 1fr))",
          sm: "repeat(auto-fill, minmax(170px, 1fr))",
          md: "repeat(auto-fill, minmax(185px, 1fr))",
        },
        gap: 1.5,
        width: "100%",
      }}
    >
      {items.map((_, i) => (
        <Box
          key={i}
          sx={{
            background: "#ffffff",
            borderRadius: POS_THEME.radius.md,
            border: `1px solid ${POS_THEME.colors.slate[200]}`,
            p: 2,
            display: "flex",
            flexDirection: "column",
            gap: 1.2,
          }}
        >
          <Skeleton
            variant="rectangular"
            width="100%"
            height={110}
            sx={{ borderRadius: POS_THEME.radius.sm }}
          />
          <Skeleton variant="text" width="80%" height={20} />
          <Skeleton variant="text" width="50%" height={16} />
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mt: 0.5 }}>
            <Skeleton variant="text" width={60} height={24} />
            <Skeleton variant="rectangular" width={28} height={28} sx={{ borderRadius: POS_THEME.radius.xs }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export function CartSkeleton() {
  return (
    <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2 }}>
      {[1, 2, 3].map((i) => (
        <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Skeleton variant="rectangular" width={36} height={36} sx={{ borderRadius: POS_THEME.radius.xs }} />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="text" width="70%" height={18} />
            <Skeleton variant="text" width="40%" height={14} />
          </Box>
          <Skeleton variant="rectangular" width={60} height={26} sx={{ borderRadius: POS_THEME.radius.xs }} />
        </Box>
      ))}
    </Box>
  );
}
