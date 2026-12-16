import React from "react";
import {
  Box,
  Typography,
  Select,
  MenuItem,
  FormControl,
  Button,
  Tooltip,
  Chip,
} from "@mui/material";
import {
  Store,
  Monitor,
  User,
  Clock,
  Tag,
  Lock,
  Unlock,
  Wifi,
  AlertTriangle,
  Smartphone,
  Plus,
  Minus,
  UtensilsCrossed,
} from "lucide-react";
import { POS_THEME, formatINR } from "../posTheme";

export default function POSTerminalHeader({
  terminal,
  setTerminal,
  cashier,
  setCashier,
  shift,
  setShift,
  shiftsList = ["Morning", "Afternoon", "Night"],
  priceLists = [],
  selectedPriceListId,
  onPriceListChange,
  activeShift,
  onOpenShift,
  onCloseShift,
  onCashMovement,
  onNavigateAppMaster,
  currentTime,
  isSelfOrder = false,
  urlStoreId = "STR-001",
  urlTable = "",
  urlRef = "",
  urlUnbilled = false,
}) {
  const isOnline = navigator.onLine !== false;

  return (
    <Box
      sx={{
        backgroundColor: "#ffffff",
        borderBottom: `1px solid ${POS_THEME.colors.slate[200]}`,
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* Self-Order Customer Banner */}
      {isSelfOrder ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: { xs: 2, sm: 3 },
            py: 1.5,
            gap: 2,
            flexWrap: "wrap",
            background: "linear-gradient(90deg, #f8fafc 0%, #ffffff 100%)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: POS_THEME.radius.md,
                background: POS_THEME.colors.successG,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
                boxShadow: "0 2px 10px rgba(16, 185, 129, 0.3)",
              }}
            >
              <Store size={22} strokeWidth={2} />
            </Box>
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography
                  sx={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: POS_THEME.colors.slate[900],
                    letterSpacing: "-0.01em",
                  }}
                >
                  Contactless POS Self-Order
                </Typography>
                <Chip
                  label="Dine-In / Kiosk"
                  size="small"
                  sx={{
                    background: POS_THEME.colors.successLight,
                    color: POS_THEME.colors.success,
                    border: `1px solid ${POS_THEME.colors.successBorder}`,
                    fontWeight: 700,
                    fontSize: 10.5,
                    height: 22,
                  }}
                />
              </Box>
              <Typography sx={{ fontSize: 11.5, color: POS_THEME.colors.slate[500] }}>
                Direct Kitchen & Dispatch Ordering
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            <Chip
              icon={<Store size={14} color={POS_THEME.colors.primary} />}
              label={`Store: ${urlStoreId}`}
              sx={{
                background: POS_THEME.colors.primaryLight,
                color: POS_THEME.colors.primary,
                fontWeight: 700,
                fontSize: 11.5,
                borderRadius: POS_THEME.radius.sm,
              }}
            />
            {urlTable && (
              <Chip
                icon={<UtensilsCrossed size={14} color={POS_THEME.colors.success} />}
                label={`Table #${urlTable}`}
                sx={{
                  background: POS_THEME.colors.successLight,
                  color: POS_THEME.colors.success,
                  border: `1.5px solid ${POS_THEME.colors.successBorder}`,
                  fontWeight: 800,
                  fontSize: 12,
                  borderRadius: POS_THEME.radius.sm,
                }}
              />
            )}
            {urlRef && (
              <Chip
                icon={<Tag size={13} color={POS_THEME.colors.warning} />}
                label={`Ref: ${urlRef}`}
                sx={{
                  background: POS_THEME.colors.warningLight,
                  color: POS_THEME.colors.warning,
                  fontWeight: 700,
                  fontSize: 11,
                  borderRadius: POS_THEME.radius.sm,
                }}
              />
            )}
            {urlUnbilled && (
              <Chip
                label="⚡ Pay at Counter Allowed"
                sx={{
                  background: "#f0fdf4",
                  color: "#15803d",
                  border: "1px solid #bbf7d0",
                  fontWeight: 700,
                  fontSize: 11,
                }}
              />
            )}
          </Box>

          <Box sx={{ textAlign: "right", display: { xs: "none", md: "block" } }}>
            <Typography
              sx={{
                fontSize: 17,
                fontWeight: 700,
                color: POS_THEME.colors.slate[800],
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {currentTime?.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </Typography>
            <Typography sx={{ fontSize: 11, color: POS_THEME.colors.slate[500] }}>
              {currentTime?.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </Typography>
          </Box>
        </Box>
      ) : (
        /* Cashier Standard Terminal Header */
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: { xs: 2, sm: 3 },
            py: 1.25,
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          {/* Left Brand + Sessions */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              flex: 1,
              minWidth: 0,
              flexWrap: "wrap",
            }}
          >
            {/* Logo / Badge */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, flexShrink: 0 }}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: POS_THEME.radius.md,
                  background: POS_THEME.colors.primaryG,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  boxShadow: "0 2px 8px rgba(79, 70, 229, 0.28)",
                }}
              >
                <Store size={20} strokeWidth={2} />
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontWeight: 800,
                    fontSize: 15,
                    color: POS_THEME.colors.slate[900],
                    letterSpacing: "-0.01em",
                    lineHeight: 1.2,
                  }}
                >
                  POS Terminal
                </Typography>
                <Typography
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: POS_THEME.colors.slate[400],
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  Point of Sale
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                height: 24,
                width: "1px",
                backgroundColor: POS_THEME.colors.slate[200],
                mx: 0.5,
                display: { xs: "none", sm: "block" },
              }}
            />

            {/* Terminal input pill */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.8,
                backgroundColor: POS_THEME.colors.slate[50],
                border: `1px solid ${POS_THEME.colors.slate[200]}`,
                borderRadius: POS_THEME.radius.sm,
                px: 1.2,
                py: 0.4,
                height: 32,
                boxSizing: "border-box",
              }}
            >
              <Monitor size={14} color={POS_THEME.colors.slate[400]} />
              <input
                value={terminal}
                onChange={(e) => setTerminal(e.target.value)}
                placeholder="Terminal"
                style={{
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: POS_THEME.colors.slate[700],
                  width: 76,
                  fontFamily: "inherit",
                }}
              />
            </Box>

            {/* Cashier input pill */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.8,
                backgroundColor: POS_THEME.colors.slate[50],
                border: `1px solid ${POS_THEME.colors.slate[200]}`,
                borderRadius: POS_THEME.radius.sm,
                px: 1.2,
                py: 0.4,
                height: 32,
                boxSizing: "border-box",
              }}
            >
              <User size={14} color={POS_THEME.colors.slate[400]} />
              <input
                value={cashier}
                onChange={(e) => setCashier(e.target.value)}
                placeholder="Cashier"
                style={{
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: POS_THEME.colors.slate[700],
                  width: 86,
                  fontFamily: "inherit",
                }}
              />
            </Box>

            {/* Shift Selector */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.6,
                backgroundColor: POS_THEME.colors.slate[50],
                border: `1px solid ${POS_THEME.colors.slate[200]}`,
                borderRadius: POS_THEME.radius.sm,
                px: 1.2,
                height: 32,
                boxSizing: "border-box",
              }}
            >
              <Clock size={14} color={POS_THEME.colors.slate[400]} />
              <FormControl size="small" variant="standard">
                <Select
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  disableUnderline
                  sx={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: POS_THEME.colors.slate[700],
                    minWidth: 84,
                    "& .MuiSelect-select": { py: 0 },
                    "& .MuiSelect-icon": { fontSize: 16, color: POS_THEME.colors.slate[400] },
                  }}
                >
                  {shiftsList.map((s) => (
                    <MenuItem key={s} value={s} sx={{ fontSize: 12.5 }}>
                      {s}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Price List Selector */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.8,
                backgroundColor: POS_THEME.colors.primaryLight,
                border: `1.5px solid #c7d2fe`,
                borderRadius: POS_THEME.radius.sm,
                px: 1.2,
                height: 32,
                boxSizing: "border-box",
              }}
            >
              <Tag size={14} color={POS_THEME.colors.primary} />
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: POS_THEME.colors.primary,
                  whiteSpace: "nowrap",
                  textTransform: "uppercase",
                  letterSpacing: "0.02em",
                }}
              >
                Price List:
              </Typography>
              <FormControl size="small" variant="standard">
                <Select
                  value={selectedPriceListId || ""}
                  onChange={(e) => onPriceListChange(e.target.value)}
                  disableUnderline
                  sx={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: POS_THEME.colors.primary,
                    maxWidth: 180,
                    "& .MuiSelect-select": { py: 0, textOverflow: "ellipsis", overflow: "hidden" },
                    "& .MuiSelect-icon": { fontSize: 16, color: POS_THEME.colors.primary },
                  }}
                >
                  {priceLists.map((pl) => (
                    <MenuItem key={pl.id} value={pl.id} sx={{ fontSize: 12 }}>
                      {pl.name || pl.priceListName || `Price List #${pl.id}`}{" "}
                      {pl.currency ? `(${pl.currency})` : ""}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Shift Status & Cash Movements */}
            {activeShift ? (
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.8 }}>
                <Box
                  onClick={onCloseShift}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.8,
                    backgroundColor: POS_THEME.colors.successLight,
                    border: `1px solid ${POS_THEME.colors.successBorder}`,
                    borderRadius: POS_THEME.radius.full,
                    px: 1.3,
                    py: 0.4,
                    cursor: "pointer",
                    height: 30,
                    boxSizing: "border-box",
                    transition: "all 0.15s ease",
                    "&:hover": {
                      backgroundColor: "#d1fae5",
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      backgroundColor: POS_THEME.colors.success,
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: 11.5,
                      color: POS_THEME.colors.success,
                      fontWeight: 700,
                    }}
                  >
                    Shift Open · {formatINR(activeShift.opening_cash)}
                  </Typography>
                  <Unlock size={13} color={POS_THEME.colors.success} />
                </Box>

                <Box sx={{ display: "flex", gap: 0.5 }}>
                  <Tooltip title="Cash In (Record Float/Advance)">
                    <Button
                      size="small"
                      onClick={() => onCashMovement("CASH_IN")}
                      startIcon={<Plus size={12} />}
                      sx={{
                        textTransform: "none",
                        fontSize: 11,
                        fontWeight: 700,
                        backgroundColor: POS_THEME.colors.successLight,
                        color: POS_THEME.colors.success,
                        border: `1px solid ${POS_THEME.colors.successBorder}`,
                        borderRadius: POS_THEME.radius.full,
                        minWidth: 0,
                        px: 1,
                        py: 0.2,
                        height: 28,
                        "&:hover": { backgroundColor: "#d1fae5" },
                      }}
                    >
                      In
                    </Button>
                  </Tooltip>
                  <Tooltip title="Cash Out (Petty Cash/Deposit)">
                    <Button
                      size="small"
                      onClick={() => onCashMovement("CASH_OUT")}
                      startIcon={<Minus size={12} />}
                      sx={{
                        textTransform: "none",
                        fontSize: 11,
                        fontWeight: 700,
                        backgroundColor: POS_THEME.colors.warningLight,
                        color: POS_THEME.colors.warning,
                        border: `1px solid ${POS_THEME.colors.warningBorder}`,
                        borderRadius: POS_THEME.radius.full,
                        minWidth: 0,
                        px: 1,
                        py: 0.2,
                        height: 28,
                        "&:hover": { backgroundColor: "#fef3c7" },
                      }}
                    >
                      Out
                    </Button>
                  </Tooltip>
                </Box>
              </Box>
            ) : (
              <Box
                onClick={onOpenShift}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.8,
                  backgroundColor: POS_THEME.colors.warningLight,
                  border: `1px solid ${POS_THEME.colors.warningBorder}`,
                  borderRadius: POS_THEME.radius.full,
                  px: 1.3,
                  py: 0.4,
                  cursor: "pointer",
                  height: 30,
                  boxSizing: "border-box",
                  transition: "all 0.15s ease",
                  "&:hover": {
                    backgroundColor: "#fef3c7",
                  },
                }}
              >
                <Lock size={13} color={POS_THEME.colors.warning} />
                <Typography
                  sx={{
                    fontSize: 11.5,
                    color: POS_THEME.colors.warning,
                    fontWeight: 700,
                  }}
                >
                  Open Shift
                </Typography>
              </Box>
            )}

            {/* Status Pills */}
            <Box sx={{ display: "flex", gap: 0.7, alignItems: "center" }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.6,
                  backgroundColor: isOnline ? POS_THEME.colors.successLight : POS_THEME.colors.dangerLight,
                  border: `1px solid ${isOnline ? POS_THEME.colors.successBorder : POS_THEME.colors.dangerBorder}`,
                  borderRadius: POS_THEME.radius.full,
                  px: 1,
                  py: 0.3,
                  height: 26,
                  boxSizing: "border-box",
                }}
              >
                <Wifi size={12} color={isOnline ? POS_THEME.colors.success : POS_THEME.colors.danger} />
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: isOnline ? POS_THEME.colors.success : POS_THEME.colors.danger,
                  }}
                >
                  {isOnline ? "Online" : "Offline"}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.6,
                  backgroundColor: POS_THEME.colors.warningLight,
                  border: `1px solid ${POS_THEME.colors.warningBorder}`,
                  borderRadius: POS_THEME.radius.full,
                  px: 1,
                  py: 0.3,
                  height: 26,
                  boxSizing: "border-box",
                }}
              >
                <AlertTriangle size={12} color={POS_THEME.colors.warning} />
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: POS_THEME.colors.warning,
                  }}
                >
                  Stock Alert
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Right Action & Clock */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexShrink: 0 }}>
            <Button
              variant="contained"
              onClick={onNavigateAppMaster}
              startIcon={<Smartphone size={15} />}
              sx={{
                background: "linear-gradient(135deg, #e11d48 0%, #be123c 100%)",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: 12,
                px: 1.8,
                py: 0.65,
                borderRadius: POS_THEME.radius.sm,
                textTransform: "none",
                boxShadow: "0 2px 8px rgba(225, 29, 72, 0.35)",
                whiteSpace: "nowrap",
                letterSpacing: "0.01em",
                "&:hover": {
                  background: "#9f1239",
                  boxShadow: "0 4px 12px rgba(190, 18, 60, 0.45)",
                },
              }}
            >
              App Link
            </Button>

            <Box sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}>
              <Typography
                sx={{
                  fontSize: 17,
                  fontWeight: 800,
                  color: POS_THEME.colors.slate[900],
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1.1,
                }}
              >
                {currentTime?.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
              </Typography>
              <Typography
                sx={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  color: POS_THEME.colors.slate[500],
                }}
              >
                {currentTime?.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
