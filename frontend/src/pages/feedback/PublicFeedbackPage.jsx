import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import publicApi from "../../api/publicApi";
import { getFileUrl } from "../../config/environment";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  FormControlLabel,
  Checkbox,
  CircularProgress,
  Avatar,
  Chip,
  Divider,
} from "@mui/material";
import {
  Star,
  StarBorder,
  CheckCircle,
  ErrorOutline,
  Build,
  Person,
  Schedule,
  LocationOn,
  AssignmentTurnedIn,
  SentimentSatisfiedAlt,
  ThumbUp,
} from "@mui/icons-material";

const RATING_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

function StarRating({ value, onChange, label, disabled = false }) {
  const [hoverVal, setHoverVal] = useState(0);
  const activeVal = hoverVal || value || 0;

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.8 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          {label}
        </Typography>
        {activeVal > 0 && (
          <Chip
            size="small"
            label={`${activeVal} Star${activeVal > 1 ? "s" : ""} — ${RATING_LABELS[activeVal] || ""}`}
            sx={{
              fontWeight: 700,
              fontSize: 11,
              bgcolor: activeVal >= 4 ? "#dcfce7" : activeVal === 3 ? "#fef3c7" : "#fee2e2",
              color: activeVal >= 4 ? "#166534" : activeVal === 3 ? "#92400e" : "#991b1b",
              border: "1px solid",
              borderColor: activeVal >= 4 ? "#bbf7d0" : activeVal === 3 ? "#fde68a" : "#fecaca",
            }}
          />
        )}
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= activeVal;
          return (
            <Box
              key={star}
              onClick={() => !disabled && onChange(star)}
              onMouseEnter={() => !disabled && setHoverVal(star)}
              onMouseLeave={() => !disabled && setHoverVal(0)}
              sx={{
                cursor: disabled ? "default" : "pointer",
                p: 0.6,
                borderRadius: "10px",
                transition: "all 0.18s ease-in-out",
                bgcolor: filled ? "#fef9c3" : "transparent",
                transform: !disabled && hoverVal === star ? "scale(1.2)" : "scale(1)",
                "&:hover": {
                  bgcolor: !disabled ? "#fef08a" : "transparent",
                },
              }}
            >
              {filled ? (
                <Star sx={{ fontSize: 34, color: "#eab308" }} />
              ) : (
                <StarBorder sx={{ fontSize: 34, color: "#cbd5e1" }} />
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

export default function PublicFeedbackPage() {
  const { token } = useParams();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [ticketData, setTicketData] = useState(null);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // Form states
  const [rating, setRating] = useState(5);
  const [engineerRating, setEngineerRating] = useState(5);
  const [workQualityRating, setWorkQualityRating] = useState(5);
  const [comments, setComments] = useState("");
  const [closureConfirmed, setClosureConfirmed] = useState(true);

  useEffect(() => {
    if (!token) {
      setErrorMsg("No feedback token found in link.");
      setLoading(false);
      return;
    }
    verifyToken();
  }, [token]);

  const verifyToken = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await publicApi.get(`/api/public/feedback/${encodeURIComponent(token)}`);
      const data = res.data || {};
      setTicketData(data);
      if (data.alreadySubmitted) {
        setAlreadySubmitted(true);
      }
    } catch (err) {
      console.error("Token verification failed:", err);
      const msg = err.response?.data?.message || "Invalid or expired feedback link.";
      setErrorMsg(msg);
      if (err.response?.data?.alreadySubmitted) {
        setAlreadySubmitted(true);
        setTicketData(err.response.data);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return;

    if (!rating) {
      alert("Please provide an Overall Service rating.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        token,
        rating,
        engineerRating,
        workQualityRating,
        comments,
        closureConfirmed,
      };
      await publicApi.post("/api/public/feedback/submit", payload);
      setSubmittedSuccess(true);
      setAlreadySubmitted(true);
    } catch (err) {
      console.error("Failed to submit feedback:", err);
      const msg = err.response?.data?.message || "Failed to submit feedback. Link may have already been used.";
      setErrorMsg(msg);
      if (err.response?.status === 409 || err.response?.data?.alreadySubmitted) {
        setAlreadySubmitted(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", bgcolor: "#f8fafc", p: 3 }}>
        <CircularProgress size={44} sx={{ color: "#4f46e5", mb: 2 }} />
        <Typography sx={{ fontWeight: 600, color: "#64748b", fontSize: 15 }}>
          Verifying secure feedback link...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f1f5f9",
        py: { xs: 3, sm: 5 },
        px: { xs: 2, sm: 3 },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 640 }}>
        {/* Brand Banner */}
        <Box
          sx={{
            background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 45%, #4f46e5 100%)",
            borderRadius: "20px 20px 0 0",
            p: { xs: 3, sm: 4 },
            color: "#ffffff",
            position: "relative",
            overflow: "hidden",
            boxShadow: "0 10px 25px -5px rgba(79, 70, 229, 0.25)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: "12px",
                bgcolor: "rgba(255, 255, 255, 0.15)",
                backdropFilter: "blur(8px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AssignmentTurnedIn sx={{ color: "#a5b4fc", fontSize: 24 }} />
            </Box>
            <Typography sx={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#c7d2fe" }}>
              BizCore Customer Care
            </Typography>
          </Box>
          <Typography sx={{ fontSize: { xs: 22, sm: 26 }, fontWeight: 800, letterSpacing: "-0.02em", mb: 0.8 }}>
            Service Completion & Feedback
          </Typography>
          <Typography sx={{ fontSize: 14, color: "rgba(255, 255, 255, 0.85)", lineHeight: 1.5 }}>
            Help us maintain the highest standard of service by rating your recent technician visit.
          </Typography>
        </Box>

        {/* Content Card */}
        <Card
          sx={{
            borderRadius: "0 0 20px 20px",
            border: "1px solid #e2e8f0",
            borderTop: "none",
            boxShadow: "0 15px 35px -5px rgba(15, 23, 42, 0.08)",
            bgcolor: "#ffffff",
          }}
        >
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            {/* If Link is Invalid / Not Found */}
            {errorMsg && !ticketData && (
              <Box sx={{ textAlign: "center", py: 4 }}>
                <ErrorOutline sx={{ fontSize: 56, color: "#ef4444", mb: 1.5 }} />
                <Typography sx={{ fontSize: 18, fontWeight: 800, color: "#0f172a", mb: 1 }}>
                  Link Invalid or Expired
                </Typography>
                <Typography sx={{ fontSize: 14, color: "#64748b", maxWidth: 420, mx: "auto" }}>
                  {errorMsg}
                </Typography>
              </Box>
            )}

            {/* If Link was Already Submitted */}
            {(alreadySubmitted || submittedSuccess) && (
              <Box sx={{ textAlign: "center", py: 3 }}>
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    bgcolor: "#dcfce7",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <CheckCircle sx={{ fontSize: 38, color: "#16a34a" }} />
                </Box>
                <Typography sx={{ fontSize: 20, fontWeight: 800, color: "#0f172a", mb: 1 }}>
                  {submittedSuccess ? "Thank You for Your Feedback!" : "Feedback Already Submitted"}
                </Typography>
                <Typography sx={{ fontSize: 14, color: "#475569", lineHeight: 1.6, maxWidth: 460, mx: "auto", mb: 2.5 }}>
                  {submittedSuccess
                    ? "Your ratings, technician evaluation, and service closure confirmation have been successfully saved. Your feedback helps us continuously improve!"
                    : "This secure one-time feedback link has already been used and is closed. Multiple submissions are not permitted for security and audit integrity."}
                </Typography>

                {ticketData && (
                  <Box
                    sx={{
                      bgcolor: "#f8fafc",
                      border: "1.5px solid #e2e8f0",
                      borderRadius: "14px",
                      p: 2.5,
                      textAlign: "left",
                    }}
                  >
                    <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", mb: 1 }}>
                      Ticket Summary
                    </Typography>
                    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5, fontSize: 13.5 }}>
                      <Box>
                        <Typography sx={{ fontSize: 11.5, color: "#94a3b8", fontWeight: 600 }}>WORK ORDER REF</Typography>
                        <Typography sx={{ fontWeight: 700, color: "#1e293b", fontFamily: "monospace" }}>
                          {ticketData.woRef || `#${ticketData.ticketId}`}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: 11.5, color: "#94a3b8", fontWeight: 600 }}>CUSTOMER</Typography>
                        <Typography sx={{ fontWeight: 600, color: "#1e293b" }}>{ticketData.customerName || "N/A"}</Typography>
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: 11.5, color: "#94a3b8", fontWeight: 600 }}>TECHNICIAN</Typography>
                        <Typography sx={{ fontWeight: 600, color: "#1e293b" }}>{ticketData.engineerName || "Assigned Engineer"}</Typography>
                      </Box>
                      <Box>
                        <Typography sx={{ fontSize: 11.5, color: "#94a3b8", fontWeight: 600 }}>OVERALL RATING</Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <Star sx={{ fontSize: 18, color: "#eab308" }} />
                          <Typography sx={{ fontWeight: 800, color: "#1e293b" }}>
                            {ticketData.rating || rating}/5 Stars
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>
                )}
              </Box>
            )}

            {/* Active Feedback Form */}
            {!alreadySubmitted && !submittedSuccess && ticketData && (
              <form onSubmit={handleSubmit}>
                {/* Ticket Details Ribbon */}
                <Box
                  sx={{
                    bgcolor: "#f8fafc",
                    border: "1.5px solid #e2e8f0",
                    borderRadius: "14px",
                    p: 2.5,
                    mb: 3.5,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      {ticketData.customerPhotoUrl ? (
                        <Avatar
                          src={getFileUrl(ticketData.customerPhotoUrl)}
                          alt={ticketData.customerName || "Customer"}
                          sx={{ width: 44, height: 44, border: "2px solid #4f46e5" }}
                        />
                      ) : (
                        <Avatar sx={{ width: 44, height: 44, bgcolor: "#4f46e5", fontWeight: 700 }}>
                          {(ticketData.customerName || "C").charAt(0).toUpperCase()}
                        </Avatar>
                      )}
                      <Box>
                        <Typography sx={{ fontSize: 15, fontWeight: 800, color: "#0f172a" }}>
                          {ticketData.customerName || "Valued Customer"}
                        </Typography>
                        <Typography sx={{ fontSize: 12, color: "#64748b" }}>
                          {ticketData.customerEmail || "Service Record"}
                        </Typography>
                      </Box>
                    </Box>

                    <Chip
                      label={ticketData.woRef || `#${ticketData.ticketId}`}
                      sx={{
                        fontFamily: "monospace",
                        fontWeight: 800,
                        fontSize: 12,
                        bgcolor: "#e0e7ff",
                        color: "#3730a3",
                      }}
                    />
                  </Box>

                  <Divider sx={{ my: 1.5, borderColor: "#e2e8f0" }} />

                  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Build sx={{ fontSize: 18, color: "#6366f1" }} />
                      <Box>
                        <Typography sx={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>EQUIPMENT / PRODUCT</Typography>
                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>
                          {ticketData.productName || "Standard Service Unit"}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Person sx={{ fontSize: 18, color: "#6366f1" }} />
                      <Box>
                        <Typography sx={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>SERVICE ENGINEER</Typography>
                        <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>
                          {ticketData.engineerName || "Assigned Engineer"}
                        </Typography>
                      </Box>
                    </Box>

                    {ticketData.completedDate && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Schedule sx={{ fontSize: 18, color: "#6366f1" }} />
                        <Box>
                          <Typography sx={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>COMPLETED DATE</Typography>
                          <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1e293b" }}>
                            {ticketData.completedDate}
                          </Typography>
                        </Box>
                      </Box>
                    )}

                    {ticketData.siteLocation && (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <LocationOn sx={{ fontSize: 18, color: "#6366f1" }} />
                        <Box>
                          <Typography sx={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>SITE LOCATION</Typography>
                          <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#1e293b" }}>
                            {ticketData.siteLocation}
                          </Typography>
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Box>

                {/* Rating Dimensions */}
                <Typography sx={{ fontSize: 16, fontWeight: 800, color: "#0f172a", mb: 2 }}>
                  Rate Your Experience
                </Typography>

                <StarRating
                  label="1. Overall Service Quality"
                  value={rating}
                  onChange={setRating}
                />

                <StarRating
                  label="2. Service Engineer Professional Behavior"
                  value={engineerRating}
                  onChange={setEngineerRating}
                />

                <StarRating
                  label="3. Timeliness & Work Execution"
                  value={workQualityRating}
                  onChange={setWorkQualityRating}
                />

                {/* Comments */}
                <Box sx={{ mb: 3 }}>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#334155", textTransform: "uppercase", letterSpacing: "0.04em", mb: 0.8 }}>
                    Feedback & Comments (Optional)
                  </Typography>
                  <TextField
                    multiline
                    rows={3}
                    fullWidth
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Tell us about the service quality, engineer conduct, or any suggestions..."
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "12px",
                        fontSize: 14,
                        bgcolor: "#ffffff",
                      },
                    }}
                  />
                </Box>

                {/* Service Closure Confirmation */}
                <Box
                  sx={{
                    bgcolor: "#f0fdf4",
                    border: "1.5px solid #bbf7d0",
                    borderRadius: "12px",
                    p: 2,
                    mb: 3,
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={closureConfirmed}
                        onChange={(e) => setClosureConfirmed(e.target.checked)}
                        sx={{
                          color: "#16a34a",
                          "&.Mui-checked": { color: "#16a34a" },
                        }}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#166534" }}>
                        I confirm that the service was executed satisfactorily and agree to close this ticket.
                      </Typography>
                    }
                  />
                </Box>

                {errorMsg && (
                  <Typography sx={{ color: "#ef4444", fontSize: 13, fontWeight: 600, mb: 2, textAlign: "center" }}>
                    {errorMsg}
                  </Typography>
                )}

                {/* Submit Action */}
                <Button
                  type="submit"
                  disabled={submitting}
                  fullWidth
                  sx={{
                    py: 1.5,
                    borderRadius: "12px",
                    fontSize: 15,
                    fontWeight: 800,
                    textTransform: "none",
                    background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
                    color: "#ffffff",
                    boxShadow: "0 4px 14px 0 rgba(79, 70, 229, 0.4)",
                    "&:hover": {
                      background: "linear-gradient(135deg, #4338ca 0%, #312e81 100%)",
                    },
                    "&:disabled": {
                      bgcolor: "#94a3b8",
                      color: "#ffffff",
                    },
                  }}
                  startIcon={submitting ? <CircularProgress size={18} sx={{ color: "#ffffff" }} /> : <ThumbUp />}
                >
                  {submitting ? "Submitting Feedback..." : "Submit Feedback & Close Ticket"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <Box sx={{ textAlign: "center", mt: 3 }}>
          <Typography sx={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>
            Powered by BizCore • Customer Feedback & Service
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
