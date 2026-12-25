package com.codewithhimanshu.config;

import java.util.List;
import java.util.Map;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import com.codewithhimanshu.fnd.service1.UserMenuAccessService;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

@Component
public class MenuApiAuthorizationInterceptor implements HandlerInterceptor {

    @Autowired(required = false)
    private AppUserServiceImpl userService;

    @Autowired(required = false)
    private UserMenuAccessService userMenuAccessService;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }

        String path = request.getRequestURI();
        if (path == null) return true;
        String lower = path.toLowerCase();

        // Always allow auth, menu resolution, public, static, and admin management endpoints
        if (lower.startsWith("/token/") || lower.startsWith("/auth/") || lower.startsWith("/oauth2/")
                || lower.startsWith("/fndmenu/") || lower.startsWith("/api1/")
                || lower.startsWith("/public/")
                || lower.startsWith("/uploads/") || lower.startsWith("/files/")
                || lower.startsWith("/api/getallusrgrp") || lower.startsWith("/api/manage-users")
                || lower.startsWith("/api/getallappuser") || lower.startsWith("/api/getoneappuser")
                || lower.startsWith("/api/addoneappuser") || lower.startsWith("/error")
                || lower.startsWith("/swagger") || lower.startsWith("/v2/api-docs")) {
            return true;
        }

        // Allow read-only GET requests to shared master/lookup endpoints used across authorized modules
        // (e.g., SKU Master, Tax Engine codes, Currencies, Timezones, Service Locations, Franchises, Engineers)
        if ("GET".equalsIgnoreCase(request.getMethod())) {
            if (lower.startsWith("/sku-master") || lower.startsWith("/api/sku-master")
                    || lower.startsWith("/api/tax-engine") || lower.startsWith("/tax-engine")
                    || lower.startsWith("/api/timezone") || lower.startsWith("/timezone")
                    || lower.startsWith("/api/currency") || lower.startsWith("/currency")
                    || lower.startsWith("/api/bank") || lower.startsWith("/bank")
                    || lower.startsWith("/company") || lower.startsWith("/api/company")
                    || lower.startsWith("/rolemaster") || lower.startsWith("/levelmaster")
                    || lower.startsWith("/hierarchymaster")
                    || lower.startsWith("/sm/service-locations") || lower.startsWith("/sm/franchises")
                    || lower.startsWith("/sm/engineers") || lower.startsWith("/sm/shifts")) {
                return true;
            }
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return true;
        }

        if (userService == null || userMenuAccessService == null) {
            return true;
        }

        AppUser user;
        try {
            user = userService.getLoggedInUser();
        } catch (Exception e) {
            return true;
        }
        if (user == null || user.getUserId() == null) {
            return true;
        }

        Map<String, Object> resolved = userMenuAccessService.resolveEffectivePermissionsForUser(user.getUserId());
        if (Boolean.TRUE.equals(resolved.get("isAdminOrSuper"))) {
            return true;
        }

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> perms = (List<Map<String, Object>>) resolved.get("permissions");
        if (perms == null || perms.isEmpty()) {
            return true;
        }

        // Normalize request path for route matching (strip leading /api if present)
        String normalizedPath = lower.startsWith("/api/") ? lower.substring(4) : lower;

        for (Map<String, Object> p : perms) {
            Object routeObj = p.get("route");
            if (routeObj == null) continue;
            String route = routeObj.toString().trim().toLowerCase();
            if (route.isEmpty() || "/".equals(route) || "/dashboard".equals(route) || "/all-menus".equals(route)) {
                continue;
            }

            // Check if API path corresponds to this menu route segment (e.g. /leads/... matches /leads)
            if (normalizedPath.equals(route) || normalizedPath.startsWith(route + "/")) {
                String visible = String.valueOf(p.getOrDefault("mVisible", "Y"));
                if ("N".equalsIgnoreCase(visible) || "FALSE".equalsIgnoreCase(visible)) {
                    sendForbidden(response, "You do not have permission to access this module.");
                    return false;
                }
            }
        }

        return true;
    }

    private void sendForbidden(HttpServletResponse response, String message) throws Exception {
        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType("application/json");
        response.getWriter().write("{\"status\":403,\"error\":\"Forbidden\",\"message\":\"" + message + "\"}");
    }
}
