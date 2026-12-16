import React from "react";
import RefreshIcon from "@mui/icons-material/Refresh";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import FormKeysPanel from "./FormKeysPanel";

export default function FormKeysPage() {
  return (
    <div style={{ padding: 16, width: "100%", fontFamily: "'DM Sans', sans-serif", background: "#F0F4FA", minHeight: "100vh" }}>
      <div
        style={{
          background: "linear-gradient(135deg, #0A1628 0%, #0D3260 35%, #1A73E8 70%, #1557B0 100%)",
          borderRadius: 14,
          padding: "22px 28px",
          display: "flex",
          alignItems: "center",
          gap: 18,
          marginBottom: 16,
          boxShadow: "0 10px 36px rgba(10,22,40,0.38)",
        }}
      >
        <div
          style={{
            width: 52, height: 52, background: "rgba(255,255,255,0.12)", borderRadius: 14,
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "1px solid rgba(255,255,255,0.18)", color: "#fff",
          }}
        >
          <VpnKeyIcon />
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#fff", letterSpacing: "-0.4px" }}>Public Form Keys</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", marginTop: 3 }}>
            Issue, copy, and revoke the unique keys public lead forms use to attribute submissions to your org
          </div>
        </div>
      </div>

      <FormKeysPanel />
    </div>
  );
}