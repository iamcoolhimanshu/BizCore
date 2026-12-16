import React from "react";
import { useLocation } from "react-router-dom";
import { Box } from "@mui/material";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function MainLayout({ children }) {
  const location = useLocation();
  const isAllMenus = location.pathname === "/all-menus";
  const isWorkflowDesigner = location.pathname.includes("workflow-designer");
  const hideSidebar = isAllMenus;

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        height: isWorkflowDesigner ? "100vh" : "auto",
        overflow: isWorkflowDesigner ? "hidden" : "visible",
        background: "#F8FAFC",
      }}
    >
      <Sidebar />
      <Box
        sx={{
          flex: 1,
          ml: hideSidebar ? "0px" : "var(--sidebar-width-flow, 260px)",
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          height: isWorkflowDesigner ? "100vh" : "auto",
          transition: "margin-left 0.25s ease, width 0.25s ease",
          width: hideSidebar ? "100%" : "calc(100% - var(--sidebar-width-flow, 260px))",
          overflow: isWorkflowDesigner ? "hidden" : "visible",
        }}
      >
        <Navbar />
        <Box
          sx={{
            mt: "64px",
            flex: 1,
            overflow: isWorkflowDesigner ? "hidden" : "auto",
            height: isWorkflowDesigner ? "calc(100vh - 64px)" : "auto",
            maxHeight: isWorkflowDesigner ? "calc(100vh - 64px)" : "none",
            display: isWorkflowDesigner ? "flex" : "block",
            flexDirection: isWorkflowDesigner ? "column" : "initial",
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}