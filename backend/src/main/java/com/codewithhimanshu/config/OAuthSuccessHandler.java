package com.codewithhimanshu.config;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Date;
import java.util.Map;

@Component
public class OAuthSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${jwt.secret:RealNetSecretKey}")
    private String jwtSecret;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {

        OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();
        Map<String, Object> attrs = oauthUser.getAttributes();

        String email = null;
        if (attrs.get("email") instanceof String) {
            email = ((String) attrs.get("email")).trim();
        }
        if (email == null || email.isEmpty()) {

            String login = (String) attrs.getOrDefault("login", "");
            Object idObj  = attrs.get("id");
            String ghId   = idObj != null ? String.valueOf(idObj) : "";
            email = (!login.isEmpty() ? login : "user" + ghId) + "@github.com";
        }

        String name = attrs.containsKey("name") && attrs.get("name") != null
                ? (String) attrs.get("name")
                : (String) attrs.getOrDefault("login", "User");

        String token = Jwts.builder()
                .setSubject(email)
                .claim("fullname", name)
                .claim("email", email)
                .claim("roleName", "User")
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 86400000L)) 
                .signWith(SignatureAlgorithm.HS512, jwtSecret)
                .compact();

        String encodedName  = java.net.URLEncoder.encode(name,  "UTF-8");
        String encodedEmail = java.net.URLEncoder.encode(email, "UTF-8");
        String redirectUrl  = frontendUrl
                + "/#/oauth/callback"
                + "?token="    + token
                + "&email="    + encodedEmail
                + "&fullname=" + encodedName;

        getRedirectStrategy().sendRedirect(request, response, redirectUrl);
    }
}