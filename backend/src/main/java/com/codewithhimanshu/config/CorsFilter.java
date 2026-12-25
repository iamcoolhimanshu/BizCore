package com.codewithhimanshu.config;

import java.io.IOException;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

import javax.servlet.FilterChain;
import javax.servlet.FilterConfig;
import javax.servlet.ServletException;
import javax.servlet.ServletRequest;
import javax.servlet.ServletResponse;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import com.codewithhimanshu.logging.NoLogging;

public class CorsFilter implements javax.servlet.Filter {

    private static final Set<String> ALLOWED_ORIGINS = new HashSet<>(Arrays.asList(
        "http://localhost:3000",
        "http://localhost:2003",
        "http://127.0.0.1:2003",
        "http://157.66.191.31:30174",
        "http://157.66.191.31:30177",
        "http://157.66.191.31:30178"
    ));

    @NoLogging
    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletResponse res = (HttpServletResponse) response;
        HttpServletRequest  req = (HttpServletRequest)  request;

        String origin = req.getHeader("Origin");


        boolean isBrowserExtension = origin != null
                && (origin.startsWith("chrome-extension://") || origin.startsWith("moz-extension://"));

        if (origin != null && (ALLOWED_ORIGINS.contains(origin) || isBrowserExtension)) {
            res.setHeader("Access-Control-Allow-Origin",      origin);
            res.setHeader("Access-Control-Allow-Credentials", "true");
        }


        res.setHeader("Access-Control-Allow-Methods",
            "GET, POST, PUT, DELETE, PATCH, OPTIONS");

        res.setHeader("Access-Control-Max-Age", "3600");

        res.setHeader("Access-Control-Allow-Headers",
            "Origin, X-Requested-With, Content-Type, Accept, Accept-Encoding, " +
            "Accept-Language, Host, Referer, Connection, User-Agent, " +
            "Authorization, authorization, ajax, x-csrf-token, " +
            "x-account-id, X-Account-Id, Idempotency-Key, idempotency-key, " +
            "sw-useragent, sw-version");

        res.setHeader("Access-Control-Expose-Headers", "Authorization, Idempotency-Key, idempotency-key");
        if ("OPTIONS".equalsIgnoreCase(req.getMethod())) {
            res.setStatus(HttpServletResponse.SC_OK);
            return;
        }

        chain.doFilter(request, response);
    }

    @NoLogging
    @Override
    public void destroy() {}

    @NoLogging
    @Override
    public void init(FilterConfig filterConfig) throws ServletException {}
}