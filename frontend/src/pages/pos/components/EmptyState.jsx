import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { PackageOpen } from "lucide-react";
import { POS_THEME } from "../posTheme";

export default function EmptyState(props) {
  const IconComponent = props.icon || PackageOpen;
  const ActionIconComponent = props.actionIcon;
  const title = props.title || "No records found";
  const description = props.description || "There are no items to display at this time.";
  const actionLabel = props.actionLabel;
  const onAction = props.onAction;
  const compact = props.compact || false;
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        py: compact ? 4 : 8,
        px: 3,
        width: "100%",
        borderRadius: POS_THEME.radius.lg,
        border: `1.5px dashed ${POS_THEME.colors.slate[200]}`,
        backgroundColor: "#ffffff",
        boxSizing: "border-box",
      }}
    >
      <Box
        sx={{
          width: compact ? 44 : 58,
          height: compact ? 44 : 58,
          borderRadius: POS_THEME.radius.full,
          backgroundColor: POS_THEME.colors.slate[100],
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: POS_THEME.colors.slate[400],
          mb: 1.5,
        }}
      >
        <IconComponent size={compact ? 22 : 28} strokeWidth={1.8} />
      </Box>

      <Typography
        sx={{
          fontSize: compact ? 14 : 16,
          fontWeight: 700,
          color: POS_THEME.colors.slate[800],
          mb: 0.5,
          letterSpacing: "-0.01em",
        }}
      >
        {title}
      </Typography>

      {description && (
        <Typography
          sx={{
            fontSize: compact ? 12 : 13,
            color: POS_THEME.colors.slate[500],
            maxWidth: 420,
            lineHeight: 1.5,
            mb: actionLabel ? 2 : 0,
          }}
        >
          {description}
        </Typography>
      )}

      {actionLabel && onAction && (
        <Button
          variant="contained"
          size="small"
          onClick={onAction}
          startIcon={ActionIconComponent ? <ActionIconComponent size={16} /> : undefined}
          sx={{
            textTransform: "none",
            fontWeight: 700,
            fontSize: 12.5,
            px: 2,
            py: 0.75,
            borderRadius: POS_THEME.radius.sm,
            background: POS_THEME.colors.primaryG,
            boxShadow: "0 2px 8px rgba(79, 70, 229, 0.25)",
            "&:hover": {
              background: POS_THEME.colors.primaryHover,
            },
          }}
        >
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
