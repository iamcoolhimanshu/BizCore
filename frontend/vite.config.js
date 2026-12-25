import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  // Local backend: 9393, Server backend: 30177
  const defaultLocalTarget = "http://localhost:8000";
  const defaultServerTarget = "http://157.66.191.31:30177";

  const getProxyTarget = (req) => {
    if (env.VITE_BACKEND_URL) return env.VITE_BACKEND_URL;
    if (env.BACKEND_URL) return env.BACKEND_URL;

    // Detect if accessed from server IP or server port (30178 / 30177)
    const host = req?.headers?.host || "";
    if (host.includes("157.66.191.31") || host.includes("30178") || host.includes("30177")) {
      return defaultServerTarget;
    }
    return defaultLocalTarget;
  };

  const uploadProxyConfig = {
    target: env.VITE_BACKEND_URL || defaultLocalTarget,
    changeOrigin: true,
    secure: false,
    router: (req) => getProxyTarget(req),
  };

  return {
    plugins: [react()],
    server: {
      port: 2003,
      host: true, // Listen on 0.0.0.0 for LAN and server access
      proxy: {
        "/api": uploadProxyConfig,
        "/pos": uploadProxyConfig,
        "/token": uploadProxyConfig,
        "/uploads": uploadProxyConfig,
        "/Files": uploadProxyConfig,
      },
    },
    preview: {
      port: 30178,
      host: true,
      proxy: {
        "/api": uploadProxyConfig,
        "/pos": uploadProxyConfig,
        "/token": uploadProxyConfig,
        "/uploads": uploadProxyConfig,
        "/Files": uploadProxyConfig,
      },
    },
    build: {
      outDir: "dist",
    },
  };
});
