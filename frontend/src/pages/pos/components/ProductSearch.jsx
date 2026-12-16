import React from "react";
import { Box, TextField, InputAdornment, IconButton, Tooltip } from "@mui/material";
import { Search, X, LayoutGrid, List, ScanLine } from "lucide-react";
import { POS_THEME } from "../posTheme";

export default function ProductSearch({
  search,
  setSearch,
  gridView,
  setGridView,
  onOpenScanner,
}) {
  return (
    <Box sx={{ display: "flex", gap: 1.25, alignItems: "center", width: "100%" }}>
      <TextField
        fullWidth
        size="small"
        placeholder="Search products by Name, SKU, Barcode... (Ctrl+K)"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search size={16} color={POS_THEME.colors.slate[400]} />
            </InputAdornment>
          ),
          endAdornment: search ? (
            <InputAdornment position="end">
              <IconButton size="small" onClick={() => setSearch("")} edge="end">
                <X size={14} color={POS_THEME.colors.slate[400]} />
              </IconButton>
            </InputAdornment>
          ) : null,
        }}
        sx={{
          flex: 1,
          "& .MuiOutlinedInput-root": {
            backgroundColor: "#ffffff",
            borderRadius: POS_THEME.radius.sm,
            fontSize: 13,
            "& fieldset": {
              borderColor: POS_THEME.colors.slate[200],
            },
            "&:hover fieldset": {
              borderColor: POS_THEME.colors.slate[300],
            },
            "&.Mui-focused fieldset": {
              borderColor: POS_THEME.colors.primary,
              borderWidth: "1.5px",
            },
          },
          "& input": {
            py: "8.5px",
            color: POS_THEME.colors.slate[800],
          },
        }}
      />

      {/* Grid / List View Toggle */}
      <Tooltip title={gridView ? "Switch to List View" : "Switch to Grid View"}>
        <IconButton
          onClick={() => setGridView((g) => !g)}
          sx={{
            color: POS_THEME.colors.slate[600],
            backgroundColor: "#ffffff",
            borderRadius: POS_THEME.radius.sm,
            border: `1px solid ${POS_THEME.colors.slate[200]}`,
            width: 36,
            height: 36,
            "&:hover": {
              color: POS_THEME.colors.primary,
              borderColor: POS_THEME.colors.primary,
              backgroundColor: POS_THEME.colors.primaryLight,
            },
          }}
        >
          {gridView ? <List size={18} /> : <LayoutGrid size={18} />}
        </IconButton>
      </Tooltip>

      {/* Barcode scanner quick icon */}
      <Tooltip title="Scan Barcode (Camera / Hardware Scanner)">
        <IconButton
          onClick={onOpenScanner}
          sx={{
            color: "#ffffff",
            background: POS_THEME.colors.primaryG,
            borderRadius: POS_THEME.radius.sm,
            width: 36,
            height: 36,
            boxShadow: "0 2px 8px rgba(79, 70, 229, 0.3)",
            "&:hover": {
              opacity: 0.92,
              transform: "scale(1.02)",
            },
          }}
        >
          <ScanLine size={18} />
        </IconButton>
      </Tooltip>
    </Box>
  );
}
