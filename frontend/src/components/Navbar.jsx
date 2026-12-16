import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { setAuthItem } from "../auth/authUtils";

import NavbarUI from "./NavbarUI";
import GoogleTranslateButton from "./GoogleTranslateButton";
import {
  getFromStorage,
  SwitchOrgButton,
  CalendarButton,
  QuickCreateButton,
  DataBankButton,
  ProfileModal,
  ManageUsersModal,
  SettingsModal,
} from "./NavbarFunctions";
import { SystemSettingsModal } from "../pages/systemsettings/SystemSettings";
import TimeZoneWidget from "../timezone/components/TimeZoneWidget";
import TimeZoneSettingsModal from "../timezone/components/TimeZoneSettingsModal";

import SwitchModuleDropdown from "./SwitchModuleDropdown";

export default function Navbar({ darkMode, onToggleDark, onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isDashboard = location.pathname === "/dashboard";
  const isAllMenus = location.pathname === "/all-menus";

  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [systemSettingsOpen, setSystemSettingsOpen] = useState(false);
  const [setupMode, setSetupMode] = useState(() => localStorage.getItem("setupMode") === "true");

  const handleSetupModeToggle = () => {
    setSetupMode(prev => {
      const next = !prev;
      localStorage.setItem("setupMode", String(next));
      return next;
    });
  };
  const [manageUsersOpen, setManageUsersOpen] = useState(false);
  const [profileMenu, setProfileMenu] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [timeZoneOpen, setTimeZoneOpen] = useState(false);

  const fullname = getFromStorage("fullname", "User");
  const email = getFromStorage("email", "");
  const _roleName = getFromStorage("roleName", "User");
  const shortName = getFromStorage("shortName", fullname.charAt(0).toUpperCase());
  const accountId = getFromStorage("accountId", "");
  const isSuperAdmin = localStorage.getItem("isSuperAdmin") === "true";

  const cleanEmail = String(email || "").trim().toLowerCase();
  const isHimanshuAdmin = cleanEmail === "himanshu@dekatc.com";
  const isDekatc = !isHimanshuAdmin && cleanEmail.endsWith("@dekatc.com");

  const roleName = isHimanshuAdmin
    ? "Admin"
    : isDekatc
      ? "RIS_USERS"
      : isSuperAdmin
        ? "Super Admin"
        : _roleName && _roleName.toUpperCase() === "RIS_USERS"
          ? "RIS_USERS"
          : accountId === "1"
            ? "Admin"
            : _roleName || "User";

  useEffect(() => {
    if (isHimanshuAdmin && localStorage.getItem("roleName") !== "Admin") {
      setAuthItem("roleName", "Admin");
      window.dispatchEvent(new Event("menuAccessUpdated"));
    }
  }, [isHimanshuAdmin]);

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true));
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  useEffect(() => {
    const handler = () => setSettingsOpen(true);
    const setupHandler = () => setSetupOpen(true);
    window.addEventListener("openOrgSetupModal", handler);
    window.addEventListener("openSetupModal", setupHandler);
    return () => {
      window.removeEventListener("openOrgSetupModal", handler);
      window.removeEventListener("openSetupModal", setupHandler);
    };
  }, []);

  const handleLogout = () => {
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    ["token", "userId", "accountId", "fullname", "email", "shortName",
      "roleName", "roles", "isSuperAdmin", "orgName"].forEach(k => localStorage.removeItem(k));
    setProfileMenu(null);
    navigate("/login");
  };

  const handleSystemSettings = () => {
    setSystemSettingsOpen(true);
  };

  return (
    <>
      <NavbarUI
        fullname={fullname}
        email={email}
        roleName={roleName}
        shortName={shortName}
        accountId={accountId}
        isSuperAdmin={isSuperAdmin}
        isFullscreen={isFullscreen}
        profileMenu={profileMenu}
        onFullscreen={handleFullscreen}
        onProfileMenuOpen={(e) => setProfileMenu(e.currentTarget)}
        onProfileMenuClose={() => setProfileMenu(null)}
        onProfileOpen={() => setProfileOpen(true)}
        onManageUsersOpen={() => setManageUsersOpen(true)}
        onSettingsOpen={() => setSettingsOpen(true)}
        onSetupOpen={() => setSetupOpen(true)}
        onSystemSettingsOpen={handleSystemSettings}
        setupMode={setupMode}
        onSetupModeToggle={handleSetupModeToggle}
        onLogout={handleLogout}
        SwitchOrgSlot={<SwitchOrgButton navigate={navigate} />}
        SwitchModuleSlot={null}
        CalendarSlot={<CalendarButton />}
        DataBankSlot={null}
        QuickCreateSlot={<QuickCreateButton />}
        TranslateSlot={<GoogleTranslateButton />}
        AskAiSlot={null}
        TimeZoneSlot={<TimeZoneWidget />}
        NotificationSlot={null}
      />

      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
      />
      <ManageUsersModal
        open={manageUsersOpen}
        onClose={() => setManageUsersOpen(false)}
      />
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onNavigate={onNavigate}
        mode="settings"
      />
      <SettingsModal
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        onNavigate={onNavigate}
        mode="setup"
        onOpenTimeZone={() => { setSetupOpen(false); setTimeZoneOpen(true); }}
      />
      <SystemSettingsModal
        open={systemSettingsOpen}
        onClose={() => setSystemSettingsOpen(false)}
      />
      <TimeZoneSettingsModal
        open={timeZoneOpen}
        onClose={() => setTimeZoneOpen(false)}
      />
    </>
  );
}