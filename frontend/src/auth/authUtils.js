const isServerHost = () => {
  return (
    typeof window !== "undefined" &&
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  );
};

export const getAuthStorage = () => {
  if (typeof window === "undefined") return localStorage;
  return isServerHost() ? sessionStorage : localStorage;
};

export const setAuthItem = (key, value) => {
  if (typeof window === "undefined") return;
  getAuthStorage().setItem(key, value);
  try { localStorage.setItem(key, value); } catch {}
  try { sessionStorage.setItem(key, value); } catch {}
};

export const getAuthItem = (key) => {
  if (typeof window === "undefined") return null;
  return getAuthStorage().getItem(key) || (isServerHost() ? null : localStorage.getItem(key));
};

export const clearAuthStorage = () => {
  if (typeof window === "undefined") return;
  const keys = [
    "token",
    "userId",
    "accountId",
    "fullname",
    "email",
    "shortName",
    "roleName",
    "orgName",
    "roles",
    "isSuperAdmin",
    "orgType",
    "isSupplier",
    "supplierId",
    "isDealer",
    "dealerId",
  ];
  keys.forEach((k) => {
    try { localStorage.removeItem(k); } catch {}
    try { sessionStorage.removeItem(k); } catch {}
  });
};

export const isSupplierUser = () => {
  if (typeof window === "undefined") return false;
  const isSupp = getAuthItem("isSupplier") === "true";
  const suppId = getAuthItem("supplierId");
  return isSupp || (suppId != null && suppId !== "" && suppId !== "null" && suppId !== "undefined");
};

export const isDealerUser = () => {
  if (typeof window === "undefined") return false;
  const isDeall = getAuthItem("isDealer") === "true";
  const dealerId = getAuthItem("dealerId");
  return isDeall || (dealerId != null && dealerId !== "" && dealerId !== "null" && dealerId !== "undefined");
};

export const isAdminOrSuperAdmin = () => {
  if (typeof window === "undefined") return false;

  const email = String(
    getAuthItem("email") || localStorage.getItem("email") || ""
  ).trim().toLowerCase();
  // himanshu@dekatc.com is strictly Admin
  if (email === "himanshu@dekatc.com") {
    return true;
  }
  // Any other user with email ending with @dekatc.com is strictly governed by RIS_USERS permissions
  if (email.endsWith("@dekatc.com")) {
    return false;
  }

  const isSA =
    getAuthItem("isSuperAdmin") === "true" ||
    localStorage.getItem("isSuperAdmin") === "true";
  const accId = String(
    getAuthItem("accountId") ?? localStorage.getItem("accountId") ?? ""
  ).trim();
  const roleName = String(
    getAuthItem("roleName") || localStorage.getItem("roleName") || ""
  ).trim().toLowerCase();

  let hasAdminRole = false;
  try {
    const rolesRaw = getAuthItem("roles") || localStorage.getItem("roles") || "[]";
    const rolesArr = JSON.parse(rolesRaw);
    if (Array.isArray(rolesArr)) {
      hasAdminRole = rolesArr.some((r) => {
        const name = String(r?.name || r?.roleName || r || "").toUpperCase();
        return name === "ADMIN" || name === "ROLE_ADMIN" || name === "SUPER_ADMIN" || name === "ROLE_SUPER_ADMIN" || name === "SUPER ADMIN";
      });
    }
  } catch {}

  if (isSA || accId === "0") return true;
  if (roleName === "super admin" || roleName === "admin" || hasAdminRole) return true;
  if (accId === "1" && (!roleName || roleName === "admin")) return true;
  return false;
};

export const isRisUser = () => {
  const email = String(
    getAuthItem("email") || localStorage.getItem("email") || ""
  ).trim().toLowerCase();
  if (email === "himanshu@dekatc.com") return false;
  if (email.endsWith("@dekatc.com")) return true;

  const roleName = String(
    getAuthItem("roleName") || localStorage.getItem("roleName") || ""
  ).trim().toUpperCase();
  return roleName === "RIS_USERS" || roleName === "ROLE_RIS_USERS";
};

export const isTokenValid = () => {
  if (typeof window === "undefined") return false;

  // On server, primary auth MUST come from sessionStorage (active tab session)
  // On local, check getAuthStorage() (localStorage)
  const storage = getAuthStorage();
  const token = storage.getItem("token");

  if (!token || !token.includes(".")) return false;

  try {
    const parts = token.split(".");
    if (parts.length === 3) {
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      const payload = JSON.parse(jsonPayload);
      if (payload && payload.exp) {
        const currentTime = Math.floor(Date.now() / 1000);
        if (currentTime >= payload.exp) {
          clearAuthStorage();
          return false;
        }
      }
    }
  } catch (e) {
    // If token parsing fails, fallback
  }

  return true;
};
