const configs = {

  // LOCAL
  local: {
    production: false,
    appName: "BizCore",
    backendUrl: "http://localhost:9393",
    backport: "9393",
    publicBaseUrl: "",
    frontendUrl: "http://localhost:2003",
  },

  // SERVER
  offline: {
    production: false,
    appName: "BizCore",
    backendUrl: "http://157.66.191.31:30177",
    backport: "30177",
    publicBaseUrl: "",
    frontendUrl: "http://157.66.191.31:30178",
  },

};

const getAutoEnv = () => {
  if (import.meta.env.VITE_ENV) {
    return import.meta.env.VITE_ENV;
  }
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "local";
    }
    return "offline";
  }
  return "local";
};

const ENV = getAutoEnv();
export const environment = { ...(configs[ENV] || configs.local) };

// Runtime dynamic refinement:
if (typeof window !== "undefined") {
  const host = window.location.hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1";

  if (!isLocal) {
    environment.frontendUrl = window.location.origin;
    if (host === "157.66.191.31") {
      environment.backendUrl = "http://157.66.191.31:30177";
    } else if (host.startsWith("192.168.") || host.startsWith("10.") || host.startsWith("172.")) {
      // Local LAN testing on mobile / same WiFi
      environment.backendUrl = `${window.location.protocol}//${host}:9393`;
    } else {
      // Remote server domain or IP
      environment.backendUrl = `${window.location.protocol}//${host}:30177`;
    }
  } else {
    environment.frontendUrl = window.location.origin;
  }
}

// Explicit override via Vite env if provided
if (import.meta.env.VITE_BACKEND_URL) {
  environment.backendUrl = import.meta.env.VITE_BACKEND_URL;
}

export const getFileUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("blob:")) {
    return path;
  }
  const base = environment?.backendUrl || "http://localhost:9393";
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
};

export default environment;

