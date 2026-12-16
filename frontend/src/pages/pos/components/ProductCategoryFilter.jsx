import React from "react";
import { Box, Chip } from "@mui/material";
import { POS_THEME } from "../posTheme";

export default function ProductCategoryFilter({
  categories = ["All"],
  selectedCategory = "All",
  onSelectCategory,
}) {
  return (
    <Box
      sx={{
        display: "flex",
        gap: 0.8,
        overflowX: "auto",
        width: "100%",
        py: 0.4,
        "&::-webkit-scrollbar": { height: 3 },
        "&::-webkit-scrollbar-thumb": { backgroundColor: "#cbd5e1", borderRadius: 4 },
      }}
    >
      {categories.map((c) => {
        const isSelected = selectedCategory === c;
        return (
          <Chip
            key={c}
            label={c}
            size="small"
            onClick={() => onSelectCategory(c)}
            sx={{
              fontWeight: isSelected ? 700 : 600,
              fontSize: 11.5,
              cursor: "pointer",
              backgroundColor: isSelected ? POS_THEME.colors.primary : "#ffffff",
              color: isSelected ? "#ffffff" : POS_THEME.colors.slate[600],
              border: `1px solid ${isSelected ? POS_THEME.colors.primary : POS_THEME.colors.slate[200]}`,
              borderRadius: POS_THEME.radius.full,
              px: 0.5,
              height: 28,
              boxShadow: isSelected ? "0 2px 6px rgba(79, 70, 229, 0.2)" : "none",
              transition: "all 0.15s ease",
              "&:hover": {
                backgroundColor: isSelected ? POS_THEME.colors.primaryHover : POS_THEME.colors.slate[100],
                color: isSelected ? "#ffffff" : POS_THEME.colors.slate[900],
              },
            }}
          />
        );
      })}
    </Box>
  );
}
