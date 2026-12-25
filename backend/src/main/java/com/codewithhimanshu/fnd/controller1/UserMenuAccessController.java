package com.codewithhimanshu.fnd.controller1;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.codewithhimanshu.fnd.entity1.UserMenuAccess;
import com.codewithhimanshu.fnd.response1.UserMenuOverrideDto;
import com.codewithhimanshu.fnd.response1.UserSummaryDto;
import com.codewithhimanshu.fnd.service1.UserMenuAccessService;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api1/user-menu-access")
@Api(tags = { "User Specific Menu Access Control" })
public class UserMenuAccessController {

    @Autowired
    private UserMenuAccessService userMenuAccessService;

    @Autowired
    private AppUserServiceImpl userService;

    private void checkAdminAccess() {
        AppUser loggedIn = userService.getLoggedInUser();
        if (loggedIn == null) {
            throw new org.springframework.security.access.AccessDeniedException("Authentication required");
        }
        Long accountId = loggedIn.getAccount() != null ? loggedIn.getAccount().getAccount_id() : null;
        String roleName = userMenuAccessService.resolveUserRoleName(loggedIn);

        boolean isSuperAccount = (accountId != null && accountId == 0L);
        boolean isAdmin = (accountId != null && accountId == 1L)
                || roleName.equalsIgnoreCase("Admin")
                || roleName.equalsIgnoreCase("Super Admin")
                || roleName.toUpperCase().contains("SUPER ADMIN")
                || (loggedIn.getRoles() != null && loggedIn.getRoles().stream()
                        .anyMatch(r -> r != null && r.getName() != null && r.getName().toUpperCase().contains("ADMIN")));

        if (!isSuperAccount && !isAdmin) {
            throw new org.springframework.security.access.AccessDeniedException("Admin or Super Admin access required");
        }
    }

    /**
     * Get all registered users for Menu Access Control.
     * Newly registered users immediately appear here without needing to log in first.
     */
    @GetMapping("/users")
    @ApiOperation(value = "List all registered users for menu access management")
    public ResponseEntity<List<UserSummaryDto>> getRegisteredUsers() {
        checkAdminAccess();
        List<UserSummaryDto> users = userMenuAccessService.getRegisteredUsers();
        return new ResponseEntity<>(users, HttpStatus.OK);
    }

    /**
     * Get all user-specific menu overrides for a user.
     */
    @GetMapping("/overrides/{userId}")
    @ApiOperation(value = "Get menu permission overrides for a specific user")
    public ResponseEntity<List<UserMenuAccess>> getUserOverrides(@PathVariable Long userId) {
        checkAdminAccess();
        List<UserMenuAccess> overrides = userMenuAccessService.getUserOverrides(userId);
        return new ResponseEntity<>(overrides, HttpStatus.OK);
    }

    /**
     * Bulk save / upsert menu overrides for a user.
     * Items with accessType="INHERIT" will remove the user override so they fall back to role defaults.
     */
    @PutMapping("/bulk/{userId}")
    @ApiOperation(value = "Bulk save/update menu overrides for a user")
    public ResponseEntity<?> bulkSaveUserOverrides(@PathVariable Long userId,
                                                   @RequestBody List<UserMenuOverrideDto> items) {
        checkAdminAccess();
        AppUser loggedIn = userService.getLoggedInUser();
        if (loggedIn != null && loggedIn.getUserId() != null && loggedIn.getUserId().equals(userId)) {
            throw new org.springframework.security.access.AccessDeniedException("Users cannot modify their own menu permissions");
        }
        String adminUser = loggedIn != null ? loggedIn.getUsername() : "system";

        List<UserMenuAccess> saved = userMenuAccessService.bulkSaveUserOverrides(userId, items, adminUser, loggedIn);
        Map<String, Object> res = new HashMap<>();
        res.put("success", true);
        res.put("userId", userId);
        res.put("savedOverridesCount", saved.size());
        return new ResponseEntity<>(res, HttpStatus.OK);
    }

    /**
     * Reset all menu overrides for a user (reverts all menus back to role defaults / INHERIT).
     */
    @DeleteMapping("/reset/{userId}")
    @ApiOperation(value = "Reset all menu overrides for a user to role defaults")
    public ResponseEntity<?> resetUserOverrides(@PathVariable Long userId) {
        checkAdminAccess();
        AppUser loggedIn = userService.getLoggedInUser();
        if (loggedIn != null && loggedIn.getUserId() != null && loggedIn.getUserId().equals(userId)) {
            throw new org.springframework.security.access.AccessDeniedException("Users cannot reset their own menu permissions");
        }
        userMenuAccessService.resetUserOverrides(userId, loggedIn);
        Map<String, Object> res = new HashMap<>();
        res.put("success", true);
        res.put("message", "User menu access reset to role defaults successfully");
        return new ResponseEntity<>(res, HttpStatus.OK);
    }

    /**
     * Resolve effective permissions for a user (admin preview).
     */
    @GetMapping("/effective/{userId}")
    @ApiOperation(value = "Preview effective resolved permissions for a user")
    public ResponseEntity<?> getEffectivePermissions(@PathVariable Long userId) {
        checkAdminAccess();
        Map<String, Object> resolved = userMenuAccessService.resolveEffectivePermissionsForUser(userId);
        return new ResponseEntity<>(resolved, HttpStatus.OK);
    }
}
