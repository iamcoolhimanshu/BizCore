import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  Divider,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import CheckIcon from "@mui/icons-material/Check";
import { SWITCH_MODULES, MODULE_MENUS } from "../config/navigationConfig";

export default function SwitchModuleDropdown({ currentModuleId, variant = "navbar" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelectModule = (moduleKey) => {
    handleClose();
    const modConfig = MODULE_MENUS[moduleKey];
    if (modConfig && modConfig.menus && modConfig.menus.length > 0) {
      const targetRoute = modConfig.menus[0].route;
      navigate(targetRoute);
    }
  };

  const currentMod = SWITCH_MODULES.find((m) => m.id === currentModuleId) || SWITCH_MODULES[0];

  return (
    <>
      <Button
        onClick={handleClick}
        endIcon={<KeyboardArrowDownIcon sx={{ fontSize: 18, color: "#64748B", transition: "transform 0.2s", transform: open ? "rotate(180deg)" : "none" }} />}
        startIcon={<SwapHorizIcon sx={{ fontSize: 18, color: "#059669" }} />}
        sx={{
          textTransform: "none",
          fontWeight: 600,
          fontSize: "13px",
          color: "#1E293B",
          backgroundColor: "#FFFFFF",
          border: "1.5px solid #E2E8F0",
          borderRadius: "10px",
          px: 1.8,
          py: 0.6,
          boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
          "&:hover": {
            backgroundColor: "#ECFDF5",
            borderColor: "#A7F3D0",
            color: "#059669",
          },
        }}
      >
        Switch Module
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          elevation: 0,
          sx: {
            minWidth: 280,
            maxWidth: 320,
            mt: 1,
            borderRadius: "14px",
            border: "1px solid #E2E8F0",
            boxShadow: "0 12px 32px rgba(0,0,0,0.12)",
            p: 0.8,
          },
        }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <Box sx={{ px: 1.5, py: 1, mb: 0.5 }}>
          <Typography sx={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#94A3B8" }}>
            Switch Business Module
          </Typography>
        </Box>
        <Divider sx={{ mb: 0.8, borderColor: "#F1F5F9" }} />

        {SWITCH_MODULES.map((mod) => {
          const IconComp = mod.icon;
          const isSelected = mod.id === currentModuleId;

          return (
            <MenuItem
              key={mod.id}
              onClick={() => handleSelectModule(mod.id)}
              sx={{
                borderRadius: "10px",
                my: 0.3,
                px: 1.2,
                py: 0.8,
                backgroundColor: isSelected ? "#ECFDF5" : "transparent",
                "&:hover": {
                  backgroundColor: isSelected ? "#D1FAE5" : "#F8FAFC",
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <Box
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: "8px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: mod.bg || "#F5F3FF",
                    border: `1px solid ${mod.border || "#DDD6FE"}`,
                    color: mod.themeColor || "#7C3AED",
                  }}
                >
                  <IconComp sx={{ fontSize: 17 }} />
                </Box>
              </ListItemIcon>
              <ListItemText
                primary={
                  <Typography sx={{ fontSize: "13.5px", fontWeight: isSelected ? 700 : 600, color: isSelected ? "#059669" : "#1E293B" }}>
                    {mod.label}
                  </Typography>
                }
                secondary={
                  <Typography sx={{ fontSize: "11px", color: "#64748B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {mod.description}
                  </Typography>
                }
              />
              {isSelected && (
                <CheckIcon sx={{ fontSize: 17, color: "#059669", ml: 1 }} />
              )}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
}
