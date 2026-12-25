package com.codewithhimanshu.users.controller;

import com.codewithhimanshu.config.EmailService;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity.PasswordResetRequest;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.repository1.passwordTokenRepository;
import com.codewithhimanshu.users.entity.PasswordResetToken;
import com.codewithhimanshu.utils.Port_Constant;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.Date;
import java.util.Map;
import java.util.UUID;

@RestController
@CrossOrigin
@RequestMapping("/token")
public class ForgotPasswordController {

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private passwordTokenRepository passwordTokenRepo;

    @Autowired
    private EmailService emailService;

    @Autowired
    private BCryptPasswordEncoder bcryptEncoder;

    private static final long TOKEN_EXPIRY_MS = 15L * 60L * 1000L;


    private String resolveFrontendBaseUrl(String origin, String referer) {
       
        if (origin != null && !origin.isBlank()) {
            return origin.trim();
        }

        if (referer != null && !referer.isBlank()) {
            try {
                URI uri = new URI(referer.trim());
                StringBuilder base = new StringBuilder();
                base.append(uri.getScheme()).append("://").append(uri.getHost());
                if (uri.getPort() != -1) {
                    base.append(":").append(uri.getPort());
                }
                return base.toString();
            } catch (Exception ex) {
                System.err.println("ForgotPassword: could not parse Referer header: " + referer);
            }
        }

        return "http://" + Port_Constant.LOCAL_HOST + ":" + Port_Constant.FRONTEND_PORT_9191;
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> requestPasswordReset(
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Origin",  required = false) String origin,
            @RequestHeader(value = "Referer", required = false) String referer) {

        String email = body.getOrDefault("email", "").trim();

        if (email.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required"));
        }

        AppUser user = appUserRepository.findByEmail(email);

        if (user == null) {
           
            return ResponseEntity.ok(Map.of("message", "If this email is registered, a reset link has been sent."));
        }

        String token = UUID.randomUUID().toString();
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setToken(token);
        resetToken.setUser(user);
        resetToken.setExpiryDate(new Date(System.currentTimeMillis() + TOKEN_EXPIRY_MS));
        passwordTokenRepo.save(resetToken);

        String frontendBaseUrl = resolveFrontendBaseUrl(origin, referer);
        // React app uses HashRouter: URLs must include /#/ so nginx serves index.html
        // Without /#, nginx returns 404 for /reset-password/<token>
        String resetUrl = frontendBaseUrl + "/#/reset-password/" + token;

        String subject = "SureCRM – Reset your password";
        String emailBody =
            "Hello " + (user.getFullName() != null ? user.getFullName() : user.getEmail()) + ",\n\n" +
            "We received a request to reset your SureCRM password.\n\n" +
            "Click the link below to set a new password:\n\n" +
            resetUrl + "\n\n" +
            "This link will expire in 15 minutes.\n\n" +
            "If you did not request a password reset, please ignore this email. " +
            "Your account is safe.\n\n" +
            "– The SureCRM Team";

        try {
            emailService.constructEmail(email, subject, emailBody);
        } catch (Exception e) {
            System.err.println("ForgotPassword: email send failed for " + email + ": " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Failed to send email. Please try again later."));
        }

        return ResponseEntity.ok(Map.of("message", "Password reset email sent successfully."));
    }

    @PostMapping("/reset-password/{token}")
    public ResponseEntity<?> resetPassword(
            @PathVariable String token,
            @RequestBody PasswordResetRequest req) {

        if (token == null || token.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Token is required"));
        }

        PasswordResetToken resetToken = passwordTokenRepo.findByToken(token);

        if (resetToken == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid or expired reset link. Please request a new one."));
        }

       
        if (resetToken.getExpiryDate() != null && resetToken.getExpiryDate().before(new Date())) {
            passwordTokenRepo.delete(resetToken);
            return ResponseEntity.badRequest().body(Map.of("message", "Reset link has expired. Please request a new one."));
        }

        String newPw  = req.getNewPassword();
        String confPw = req.getConfirmPassword();

        if (newPw == null || newPw.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "New password is required"));
        }
        if (!newPw.equals(confPw)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Passwords do not match"));
        }
        if (newPw.length() < 8) {
            return ResponseEntity.badRequest().body(Map.of("message", "Password must be at least 8 characters"));
        }

        AppUser user = resetToken.getUser();
        user.setUserPassw(bcryptEncoder.encode(newPw));
        user.setPwdChangedCnt(user.getPwdChangedCnt() != null ? user.getPwdChangedCnt() + 1L : 1L);
        user.setLastPwdChangedDate(new Date());
        appUserRepository.save(user);

        passwordTokenRepo.delete(resetToken);

        return ResponseEntity.ok(Map.of("message", "Password reset successfully. You can now log in."));
    }
}