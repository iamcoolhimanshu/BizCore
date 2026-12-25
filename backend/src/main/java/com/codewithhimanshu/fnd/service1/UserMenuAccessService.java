package com.codewithhimanshu.fnd.service1;

import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import java.util.concurrent.ConcurrentHashMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.fnd.entity1.GrpMenuAccess;
import com.codewithhimanshu.fnd.entity1.MenuDet;
import com.codewithhimanshu.fnd.entity1.UserMenuAccess;
import com.codewithhimanshu.fnd.repository1.GrpMenuAccessRepository;
import com.codewithhimanshu.fnd.repository1.MenuDetRepository;
import com.codewithhimanshu.fnd.repository1.UserMenuAccessRepository;
import com.codewithhimanshu.fnd.response1.UserMenuOverrideDto;
import com.codewithhimanshu.fnd.response1.UserSummaryDto;
import com.codewithhimanshu.users.entity.Role;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity1.AppUserRole;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.repository1.AppUserRoleRepository;
import com.codewithhimanshu.users.service1.EnterpriseAuditService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class UserMenuAccessService {

    @Autowired
    private UserMenuAccessRepository userMenuAccessRepository;

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private MenuDetRepository menuDetRepository;

    @Autowired
    private GrpMenuAccessRepository grpMenuAccessRepository;

    @Autowired
    private AppUserRoleRepository appUserRoleRepository;

    @Autowired(required = false)
    private EnterpriseAuditService enterpriseAuditService;

    private final Map<Long, Map<String, Object>> permissionCache = new ConcurrentHashMap<>();

    public void invalidateUserCache(Long userId) {
        if (userId != null) {
            permissionCache.remove(userId);
        }
    }

    public void invalidateAllCache() {
        permissionCache.clear();
    }

    /**
     * Fetch all registered users for Menu Access Control.
     * Newly registered users immediately appear here without needing to log in first.
     */
    public List<UserSummaryDto> getRegisteredUsers() {
        List<AppUser> allUsers = appUserRepository.findAll();
        List<UserSummaryDto> result = new ArrayList<>();

        for (AppUser u : allUsers) {
            if ("DELETED".equalsIgnoreCase(u.getStatus())) {
                continue;
            }

            String roleName = resolveUserRoleName(u);
            Long usrGrpId = u.getUsrGrp() != null ? u.getUsrGrp().getUsrGrp() : null;
            Long accId = u.getAccount() != null ? u.getAccount().getAccount_id() : null;

            result.add(UserSummaryDto.builder()
                    .userId(u.getUserId())
                    .username(u.getUsername())
                    .fullName(u.getFullName() != null && !u.getFullName().trim().isEmpty() ? u.getFullName() : u.getUsername())
                    .email(u.getEmail())
                    .roleName(roleName)
                    .usrGrpId(usrGrpId)
                    .status(u.getStatus() != null ? u.getStatus() : "Active")
                    .accountId(accId)
                    .build());
        }

        // Sort by userId ascending
        result.sort((a, b) -> Long.compare(a.getUserId(), b.getUserId()));
        return result;
    }

    /**
     * Helper to resolve the user's primary role / group display name.
     */
    public String resolveUserRoleName(AppUser user) {
        if (user.getUsrGrp() != null && user.getUsrGrp().getGroupName() != null) {
            return user.getUsrGrp().getGroupName();
        }
        if (user.getRoles() != null && !user.getRoles().isEmpty()) {
            for (Role r : user.getRoles()) {
                if (r != null && r.getName() != null) {
                    return r.getName().replace("ROLE_", "");
                }
            }
        }
        if (user.getRoleMasterName() != null && !user.getRoleMasterName().trim().isEmpty()) {
            return user.getRoleMasterName();
        }
        return "User";
    }

    /**
     * Get all explicit user-level menu overrides for a specific user.
     */
    public List<UserMenuAccess> getUserOverrides(Long userId) {
        return userMenuAccessRepository.findByUserId(userId);
    }

    /**
     * Bulk save / upsert user-specific menu overrides.
     * - "ALLOW": creates or updates record with accessType = "ALLOW", mVisible = "Y"
     * - "DENY": creates or updates record with accessType = "DENY", mVisible = "N"
     * - "INHERIT": removes any user-specific override so the menu falls back to the user's role
     */
    @Transactional
    public List<UserMenuAccess> bulkSaveUserOverrides(Long userId, List<UserMenuOverrideDto> items, String adminUsername, AppUser actor) {
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        List<UserMenuAccess> saved = new ArrayList<>();
        Date now = new Date();
        int allowCount = 0;
        int denyCount = 0;
        int inheritCount = 0;

        for (UserMenuOverrideDto dto : items) {
            Long menuId = dto.getMenuId();
            if (menuId == null) continue;

            String accessType = dto.getAccessType() != null ? dto.getAccessType().trim().toUpperCase() : "INHERIT";

            if ("INHERIT".equals(accessType)) {
                // Remove override so the user inherits their role permission
                userMenuAccessRepository.deleteByUserIdAndMenuId(userId, menuId);
                inheritCount++;
                continue;
            }

            if ("ALLOW".equals(accessType)) allowCount++;
            else if ("DENY".equals(accessType)) denyCount++;

            Optional<UserMenuAccess> existingOpt = userMenuAccessRepository.findByUserIdAndMenuId(userId, menuId);
            UserMenuAccess record = existingOpt.orElseGet(() -> {
                UserMenuAccess newRec = new UserMenuAccess();
                newRec.setUserId(userId);
                newRec.setMenuId(menuId);
                newRec.setCreatedBy(adminUsername);
                newRec.setCreatedAt(now);
                return newRec;
            });

            record.setAccessType(accessType);
            boolean isAllow = "ALLOW".equals(accessType);

            record.setMVisible(isAllow ? "Y" : "N");
            record.setMCreate(dto.getMCreate() != null ? dto.getMCreate() : (isAllow ? "Y" : "N"));
            record.setMEdit(dto.getMEdit() != null ? dto.getMEdit() : (isAllow ? "Y" : "N"));
            record.setMDelete(dto.getMDelete() != null ? dto.getMDelete() : (isAllow ? "Y" : "N"));
            record.setMQuery(dto.getMQuery() != null ? dto.getMQuery() : (isAllow ? "Y" : "N"));
            record.setMexport(dto.getMexport() != null ? dto.getMexport() : (isAllow ? "Y" : "N"));
            record.setMAi(dto.getMAi() != null ? dto.getMAi() : (isAllow ? "Y" : "N"));

            record.setUpdatedBy(adminUsername);
            record.setUpdatedAt(now);

            saved.add(userMenuAccessRepository.save(record));
        }

        invalidateUserCache(userId);

        if (enterpriseAuditService != null) {
            String summary = String.format("Updated %d menu overrides (ALLOW=%d, DENY=%d, INHERIT=%d)",
                    items.size(), allowCount, denyCount, inheritCount);
            enterpriseAuditService.recordForUser(
                    user, actor, "USER_MENU_ACCESS_UPDATE", "SECURITY",
                    "User Menu Access Control", String.valueOf(userId),
                    null, summary, "SUCCESS", null);
        }

        return saved;
    }

    /**
     * Reset all user-specific menu overrides for a user back to 100% role inheritance.
     */
    @Transactional
    public void resetUserOverrides(Long userId, AppUser actor) {
        AppUser user = appUserRepository.findById(userId).orElse(null);
        userMenuAccessRepository.deleteByUserId(userId);
        invalidateUserCache(userId);

        if (enterpriseAuditService != null && user != null) {
            enterpriseAuditService.recordForUser(
                    user, actor, "USER_MENU_ACCESS_RESET", "SECURITY",
                    "User Menu Access Control", String.valueOf(userId),
                    null, "Reset all user menu overrides to role defaults", "SUCCESS", null);
        }
    }

    /**
     * Resolve effective permissions for a user taking into account:
     * 1. Global menu status (if 'Disable' -> DENY)
     * 2. User explicit DENY -> DENY
     * 3. User explicit ALLOW -> ALLOW
     * 4. Role GrpMenuAccess -> resolve role perms
     * 5. No permission found -> DENY
     */
    public Map<String, Object> resolveEffectivePermissionsForUser(Long userId) {
        Map<String, Object> cached = permissionCache.get(userId);
        if (cached != null) {
            return cached;
        }
        AppUser user = appUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Long accountId = user.getAccount() != null ? user.getAccount().getAccount_id() : null;
        String roleName = resolveUserRoleName(user);

        boolean isSuperAccount = (accountId != null && accountId == 0L);
        boolean isAdmin = roleName.equalsIgnoreCase("Admin")
                || roleName.equalsIgnoreCase("Super Admin")
                || roleName.toUpperCase().contains("SUPER ADMIN")
                || (user.getRoles() != null && user.getRoles().stream()
                        .anyMatch(r -> r != null && r.getName() != null && r.getName().toUpperCase().contains("ADMIN")));

        boolean isAdminOrSuper = isSuperAccount || isAdmin;

        Map<String, Object> response = new HashMap<>();
        response.put("userId", userId);
        response.put("username", user.getUsername());
        response.put("roleName", roleName);
        response.put("isAdminOrSuper", isAdminOrSuper);

        if (isAdminOrSuper) {
            response.put("permissions", new ArrayList<>());
            return response;
        }

        // 1. Fetch user's role id
        Long usrGrp = user.getUsrGrp() != null ? user.getUsrGrp().getUsrGrp() : null;
        if (usrGrp == null || usrGrp == 0L) {
            List<AppUserRole> allRoles = appUserRoleRepository.findAll();
            for (AppUserRole ar : allRoles) {
                if (ar.getGroupName() != null && ar.getGroupName().trim().equalsIgnoreCase(roleName)) {
                    usrGrp = ar.getUsrGrp();
                    break;
                }
            }
            if (usrGrp == null || usrGrp == 0L) {
                for (AppUserRole ar : allRoles) {
                    if (ar.getGroupName() != null && ar.getGroupName().trim().equalsIgnoreCase("user")) {
                        usrGrp = ar.getUsrGrp();
                        break;
                    }
                }
            }
        }

        // 2. Fetch role permissions map by menuId
        Map<Long, GrpMenuAccess> rolePermsMap = new HashMap<>();
        if (usrGrp != null) {
            List<GrpMenuAccess> roleList = grpMenuAccessRepository.findAllByUsrGrp(usrGrp);
            for (GrpMenuAccess g : roleList) {
                Long mid = g.getMenuItemId() != null ? g.getMenuItemId().getMenuItemId() : g.getGmenuid();
                if (mid != null) rolePermsMap.put(mid, g);
            }
        }

        // 3. Fetch user overrides map by menuId
        List<UserMenuAccess> userOverrides = userMenuAccessRepository.findByUserId(userId);
        Map<Long, UserMenuAccess> userOverridesMap = new HashMap<>();
        for (UserMenuAccess uo : userOverrides) {
            userOverridesMap.put(uo.getMenuId(), uo);
        }

        // 4. Fetch all active menus
        List<MenuDet> allMenus = menuDetRepository.findAll();
        List<Map<String, Object>> resolvedList = new ArrayList<>();

        for (MenuDet m : allMenus) {
            Long mid = m.getMenuItemId();
            String globalStatus = m.getStatus() != null ? m.getStatus() : "Enable";
            boolean isGloballyDisabled = "Disable".equalsIgnoreCase(globalStatus);

            UserMenuAccess userOverride = userOverridesMap.get(mid);
            GrpMenuAccess roleAccess = rolePermsMap.get(mid);

            String accessType = "INHERIT";
            String mVisible = "N";
            String mCreate = "N";
            String mEdit = "N";
            String mDelete = "N";
            String mQuery = "N";
            String mexport = "N";
            String mAi = "N";

            if (isGloballyDisabled) {
                // Priority 1: Global menu inactive -> strictly DENY
                mVisible = "N";
                accessType = userOverride != null ? userOverride.getAccessType() : "INHERIT";
            } else if (userOverride != null && "DENY".equalsIgnoreCase(userOverride.getAccessType())) {
                // Priority 2: Explicit user DENY -> strictly DENY
                accessType = "DENY";
                mVisible = "N";
                mCreate = "N";
                mEdit = "N";
                mDelete = "N";
                mQuery = "N";
                mexport = "N";
                mAi = "N";
            } else if (userOverride != null && "ALLOW".equalsIgnoreCase(userOverride.getAccessType())) {
                // Priority 3: Explicit user ALLOW -> ALLOW
                accessType = "ALLOW";
                mVisible = "Y";
                mCreate = userOverride.getMCreate() != null ? userOverride.getMCreate() : "Y";
                mEdit = userOverride.getMEdit() != null ? userOverride.getMEdit() : "Y";
                mDelete = userOverride.getMDelete() != null ? userOverride.getMDelete() : "N";
                mQuery = userOverride.getMQuery() != null ? userOverride.getMQuery() : "Y";
                mexport = userOverride.getMexport() != null ? userOverride.getMexport() : "Y";
                mAi = userOverride.getMAi() != null ? userOverride.getMAi() : "Y";
            } else {
                // Priority 4: Inherit role-level permission
                accessType = "INHERIT";
                if (roleAccess != null) {
                    mVisible = roleAccess.getMVisible() != null ? roleAccess.getMVisible() : "N";
                    mCreate = roleAccess.getMCreate() != null ? roleAccess.getMCreate() : "N";
                    mEdit = roleAccess.getMEdit() != null ? roleAccess.getMEdit() : "N";
                    mDelete = roleAccess.getMDelete() != null ? roleAccess.getMDelete() : "N";
                    mQuery = roleAccess.getMQuery() != null ? roleAccess.getMQuery() : "N";
                    mexport = roleAccess.getMexport() != null ? roleAccess.getMexport() : "N";
                    mAi = roleAccess.getMAi() != null ? roleAccess.getMAi() : "N";
                } else {
                    // Priority 5: No permission found -> DENY
                    mVisible = "N";
                }
            }

            Map<String, Object> item = new HashMap<>();
            item.put("menuItemId", mid);
            item.put("menuItemDesc", m.getMenuItemDesc());
            item.put("moduleName", m.getModuleName());
            item.put("route", m.getMain_menu_action_name());
            item.put("status", m.getStatus());
            item.put("accessType", accessType);
            item.put("mVisible", mVisible);
            item.put("mCreate", mCreate);
            item.put("mEdit", mEdit);
            item.put("mDelete", mDelete);
            item.put("mQuery", mQuery);
            item.put("mexport", mexport);
            item.put("mAi", mAi);
            resolvedList.add(item);
        }

        response.put("permissions", resolvedList);
        permissionCache.put(userId, response);
        return response;
    }
}
