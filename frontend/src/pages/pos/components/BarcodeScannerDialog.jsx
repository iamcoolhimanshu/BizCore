import React from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  InputAdornment,
  Button,
  IconButton,
} from "@mui/material";
import { ScanLine, QrCode, X } from "lucide-react";
import { POS_THEME } from "../posTheme";

export default function BarcodeScannerDialog({
  open,
  onClose,
  barcodeInput,
  setBarcodeInput,
  onSubmit,
  inputRef,
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: POS_THEME.radius.lg,
          overflow: "hidden",
          boxShadow: POS_THEME.shadows.modal,
        },
      }}
    >
      <Box
        sx={{
          background: POS_THEME.colors.primaryG,
          px: 2.5,
          py: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          color: "#ffffff",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
          <ScanLine size={20} strokeWidth={2.2} />
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 14.5 }}>
              Barcode & SKU Scanner
            </Typography>
            <Typography sx={{ fontSize: 11, color: "rgba(255,255,255,0.75)" }}>
              Hardware USB scanner or manual entry
            </Typography>
          </Box>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: "#ffffff", opacity: 0.8 }}>
          <X size={18} />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3, backgroundColor: POS_THEME.colors.slate[50] }}>
        <Typography sx={{ fontSize: 12.5, color: POS_THEME.colors.slate[600], mb: 1.5 }}>
          Point your barcode reader at the product or type the barcode / SKU / name:
        </Typography>

        <TextField
          inputRef={inputRef}
          fullWidth
          autoFocus
          placeholder="Scan barcode or type SKU..."
          value={barcodeInput}
          onChange={(e) => setBarcodeInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSubmit(barcodeInput);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <QrCode size={18} color={POS_THEME.colors.primary} />
              </InputAdornment>
            ),
          }}
          sx={{
            mb: 2.5,
            "& .MuiOutlinedInput-root": {
              backgroundColor: "#ffffff",
              borderRadius: POS_THEME.radius.sm,
              fontSize: 14,
              fontWeight: 600,
              "& fieldset": { borderColor: POS_THEME.colors.slate[300] },
              "&.Mui-focused fieldset": {
                borderColor: POS_THEME.colors.primary,
                borderWidth: 2,
              },
            },
          }}
        />

        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={onClose}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              fontWeight: 700,
              color: POS_THEME.colors.slate[600],
              borderColor: POS_THEME.colors.slate[300],
            }}
          >
            Cancel
          </Button>

          <Button
            fullWidth
            variant="contained"
            onClick={() => onSubmit(barcodeInput)}
            disabled={!barcodeInput.trim()}
            sx={{
              borderRadius: POS_THEME.radius.sm,
              textTransform: "none",
              fontWeight: 800,
              background: POS_THEME.colors.primaryG,
              boxShadow: "0 2px 8px rgba(79, 70, 229, 0.3)",
            }}
          >
            Find & Add
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
