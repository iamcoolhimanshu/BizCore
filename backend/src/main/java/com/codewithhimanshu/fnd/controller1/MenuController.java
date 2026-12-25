package com.codewithhimanshu.fnd.controller1;

import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.codewithhimanshu.exceptions.ResourceNotFoundException;
import com.codewithhimanshu.fnd.entity1.GrpMenuAccess;
import com.codewithhimanshu.fnd.entity1.MenuDet;
import com.codewithhimanshu.fnd.entity1.MixMenuNew;
import com.codewithhimanshu.fnd.repository1.GrpMenuAccessRepository;
import com.codewithhimanshu.fnd.repository1.MenuDetRepository;
import com.codewithhimanshu.fnd.service1.GrpMenuAccessServiceImpl;
import com.codewithhimanshu.fnd.service1.MenuDetServiceImpl;
import com.codewithhimanshu.fnd.service1.UserMenuAccessService;
import com.codewithhimanshu.users.entity1.AppUserRole;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.repository1.AppUserRoleRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import io.swagger.annotations.Api;

@RestController
@RequestMapping(value = "/api1", produces = MediaType.APPLICATION_JSON_VALUE)
@Api(tags = { "Rn_Menu_Group" })
@CrossOrigin("*")
public class MenuController {

    @Autowired
    private AppUserServiceImpl userService;

    @Autowired(required = false)
    private UserMenuAccessService userMenuAccessService;

    @Autowired
    private AppUserRoleRepository appUserRoleRepository;

    @Autowired
    private AppUserRepository appUserRepository;

    private final MenuDetServiceImpl menuDetServiceImpl;
    private final GrpMenuAccessServiceImpl grpMenuAccessServiceImpl;
    private final AppUserServiceImpl appUserServiceImpl;
    private final MenuDetRepository menuDetRepository;
    private final GrpMenuAccessRepository grpMenuAccessRepository;

    @Autowired
    public MenuController(MenuDetServiceImpl menuDetServiceImpl,
                          GrpMenuAccessServiceImpl grpMenuAccessServiceImpl,
                          AppUserServiceImpl appUserServiceImpl,
                          MenuDetRepository menuDetRepository,
                          GrpMenuAccessRepository grpMenuAccessRepository) {
        this.menuDetServiceImpl = menuDetServiceImpl;
        this.grpMenuAccessServiceImpl = grpMenuAccessServiceImpl;
        this.appUserServiceImpl = appUserServiceImpl;
        this.menuDetRepository = menuDetRepository;
        this.grpMenuAccessRepository = grpMenuAccessRepository;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // SEC MENU DET ENDPOINTS
    // ─────────────────────────────────────────────────────────────────────────

    /** Get all menus joined with grp access (mixed view) */
    @GetMapping("/allmenus")
    public ResponseEntity<?> getallmenu() {
        List<MixMenuNew> menu = menuDetRepository.getallmenu();
        return new ResponseEntity<>(menu, HttpStatus.OK);
    }

    /** Add a new menu item */
    @PostMapping("/Sec_menuDet")
    public ResponseEntity<?> adddata(@RequestBody MenuDet menuDet) {
        MenuDet save = menuDetRepository.save(menuDet);
        return new ResponseEntity<>(save, HttpStatus.CREATED);
    }

    /** Get a single menu item by ID */
    @GetMapping("/Sec_menuDet/{menu_item_id}")
    public ResponseEntity<?> getdata(@PathVariable Long menu_item_id) {
        MenuDet save = menuDetRepository.findById(menu_item_id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found for id: " + menu_item_id));
        return new ResponseEntity<>(save, HttpStatus.OK);
    }

    /** Get all root menus with their sub-menus (MenuDet hierarchy) */
    @GetMapping("/submenu1")
    public ResponseEntity<?> submenu() {
        List<MenuDet> root = menuDetRepository.findAllRootsByMenuId();
        for (MenuDet m : root) {
            List<MenuDet> allSubmenu = menuDetRepository.findAllSubmenuByMenuId(m.getMenuItemId());
            m.setSubMenus(allSubmenu);
        }
        return new ResponseEntity<>(root, HttpStatus.OK);
    }

    /** Get only sub-menus of a given parent menu item (MenuDet) */
    @GetMapping("/submenu1/{menu_item_id}")
    public ResponseEntity<?> getonlysubmenu(@PathVariable Long menu_item_id) {
        List<MenuDet> submenu = menuDetRepository.findAllSubmenuByMenuId(menu_item_id);
        return new ResponseEntity<>(submenu, HttpStatus.OK);
    }

    /** Update a menu item by ID */
    @PutMapping("/submenu1/{menu_item_id}")
    public ResponseEntity<?> updatedata(@RequestBody MenuDet d, @PathVariable Long menu_item_id) {
        MenuDet menu = menuDetRepository.findById(menu_item_id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found for id: " + menu_item_id));
        menu.setItemSeq(d.getItemSeq());
        menu.setMain_menu_action_name(d.getMain_menu_action_name());
        menu.setMain_menu_icon_name(d.getMain_menu_icon_name());
        menu.setMenuId(d.getMenuId());
        menu.setMenuItemDesc(d.getMenuItemDesc());
        menu.setModuleName(d.getModuleName());
        menu.setStatus(d.getStatus());
        MenuDet save = menuDetRepository.save(menu);
        if (userMenuAccessService != null) userMenuAccessService.invalidateAllCache();
        return new ResponseEntity<>(save, HttpStatus.OK);
    }

    /** Delete a menu item, its sub-menus, and all their GrpMenuAccess records */
    @DeleteMapping({ "/menu/{menu_item_id}", "/deletemenu/{menu_item_id}" })
    public ResponseEntity<?> delete(@PathVariable Long menu_item_id) {
        List<MenuDet> childMenus = menuDetRepository.findAllSubmenuByMenuId(menu_item_id);
        for (MenuDet child : childMenus) {
            List<GrpMenuAccess> childAccess = grpMenuAccessRepository.findlist(child.getMenuItemId());
            if (childAccess != null && !childAccess.isEmpty()) {
                grpMenuAccessRepository.deleteAll(childAccess);
            }
            menuDetRepository.delete(child);
        }

        List<GrpMenuAccess> findlist = grpMenuAccessRepository.findlist(menu_item_id);
        if (findlist != null && !findlist.isEmpty()) {
            grpMenuAccessRepository.deleteAll(findlist);
        }
        MenuDet menu = menuDetRepository.findById(menu_item_id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found for id: " + menu_item_id));
        menuDetRepository.delete(menu);
        if (userMenuAccessService != null) userMenuAccessService.invalidateAllCache();
        return new ResponseEntity<>("Deleted successfully", HttpStatus.OK);
    }

    /**
     * Sync application menus from the frontend navigation registry into SEC_MENU_DET.
     * Creates missing menus and enriches existing ones without overwriting custom edits.
     */
    @PostMapping("/sync-app-menus")
    public ResponseEntity<?> syncAppMenus(@RequestBody List<MenuDet> appMenus) {
        if (appMenus == null || appMenus.isEmpty()) {
            Map<String, Object> emptyRes = new HashMap<>();
            emptyRes.put("created", 0);
            emptyRes.put("existing", 0);
            emptyRes.put("total", 0);
            return new ResponseEntity<>(emptyRes, HttpStatus.OK);
        }

        List<MenuDet> allExisting = menuDetRepository.findAll();
        Map<String, MenuDet> byRoute = new HashMap<>();
        Map<String, MenuDet> byNameAndModule = new HashMap<>();
        for (MenuDet existing : allExisting) {
            if (existing.getMain_menu_action_name() != null && !existing.getMain_menu_action_name().trim().isEmpty()) {
                byRoute.put(existing.getMain_menu_action_name().trim().toLowerCase(), existing);
            }
            String desc = existing.getMenuItemDesc() != null ? existing.getMenuItemDesc().trim().toLowerCase() : "";
            String mod = existing.getModuleName() != null ? existing.getModuleName().trim().toLowerCase() : "";
            byNameAndModule.put(desc + "::" + mod, existing);
        }

        int created = 0;
        int existingCount = 0;
        for (MenuDet incoming : appMenus) {
            if (incoming.getMenuItemDesc() == null || incoming.getMenuItemDesc().trim().isEmpty()) {
                continue;
            }
            String routeKey = incoming.getMain_menu_action_name() != null
                    ? incoming.getMain_menu_action_name().trim().toLowerCase()
                    : "";
            String descKey = incoming.getMenuItemDesc().trim().toLowerCase();
            String modKey = incoming.getModuleName() != null ? incoming.getModuleName().trim().toLowerCase() : "";

            MenuDet matched = !routeKey.isEmpty() ? byRoute.get(routeKey) : null;
            if (matched == null) {
                matched = byNameAndModule.get(descKey + "::" + modKey);
            }
            if (matched == null) {
                // Also match by name alone when moduleName was previously blank
                matched = byNameAndModule.get(descKey + "::");
            }

            if (matched != null) {
                boolean changed = false;
                if ((matched.getModuleName() == null || matched.getModuleName().trim().isEmpty())
                        && incoming.getModuleName() != null && !incoming.getModuleName().trim().isEmpty()) {
                    matched.setModuleName(incoming.getModuleName().trim());
                    changed = true;
                }
                if ((matched.getMain_menu_action_name() == null || matched.getMain_menu_action_name().trim().isEmpty())
                        && incoming.getMain_menu_action_name() != null && !incoming.getMain_menu_action_name().trim().isEmpty()) {
                    matched.setMain_menu_action_name(incoming.getMain_menu_action_name().trim());
                    changed = true;
                }
                if (matched.getStatus() == null || matched.getStatus().trim().isEmpty()) {
                    matched.setStatus("Enable");
                    changed = true;
                }
                if (changed) {
                    menuDetRepository.save(matched);
                }
                existingCount++;
            } else {
                MenuDet newMenu = new MenuDet();
                newMenu.setMenuItemDesc(incoming.getMenuItemDesc().trim());
                newMenu.setModuleName(incoming.getModuleName() != null ? incoming.getModuleName().trim() : "General");
                newMenu.setMain_menu_action_name(incoming.getMain_menu_action_name() != null ? incoming.getMain_menu_action_name().trim() : "");
                newMenu.setMain_menu_icon_name(incoming.getMain_menu_icon_name() != null ? incoming.getMain_menu_icon_name().trim() : "");
                newMenu.setItemSeq(incoming.getItemSeq() != null ? incoming.getItemSeq() : (long) (allExisting.size() + created + 1));
                newMenu.setMenuId(incoming.getMenuId() != null ? incoming.getMenuId() : 0L);
                newMenu.setStatus(incoming.getStatus() != null && !incoming.getStatus().trim().isEmpty() ? incoming.getStatus() : "Enable");
                MenuDet saved = menuDetRepository.save(newMenu);
                if (!routeKey.isEmpty()) byRoute.put(routeKey, saved);
                byNameAndModule.put(descKey + "::" + modKey, saved);
                created++;
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("created", created);
        result.put("existing", existingCount);
        result.put("total", created + existingCount);
        return new ResponseEntity<>(result, HttpStatus.OK);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GRP MENU ACCESS ENDPOINTS
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * GET all GrpMenuAccess records for a role (usr_grp), including sub-menus.
     *
     * FIX: The original code called grpMenuAccessRepository.findByUsrGrp(usr_grp)
     * which returns a single GrpMenuAccess object — but the query returns ALL rows
     * for that role (22 rows in this case), causing NonUniqueResultException.
     * Fixed by using findAllByUsrGrp which correctly returns List<GrpMenuAccess>.
     */
    @GetMapping("/grpmenuaccess/{usr_grp}")
    public ResponseEntity<?> GETGROUPMENU(@PathVariable Long usr_grp) {
        // Returns all GrpMenuAccess rows for this role, ordered by item_seq
        List<GrpMenuAccess> list = grpMenuAccessRepository.findAllByUsrGrp(usr_grp);
        return new ResponseEntity<>(list, HttpStatus.OK);
    }

    /** Get all GrpMenuAccess records (no filter) */
    @GetMapping("/getAllData")
    public ResponseEntity<List<GrpMenuAccess>> getAllGroupMenuAccess() {
        List<GrpMenuAccess> listgrp = grpMenuAccessRepository.findAll();
        return new ResponseEntity<>(listgrp, HttpStatus.OK);
    }

    private AppUserRole resolveRole(String usrGrpStr) {
        if (usrGrpStr == null || usrGrpStr.trim().isEmpty()) {
            throw new ResourceNotFoundException("Role parameter is missing");
        }
        String trimmed = usrGrpStr.trim();
        try {
            Long id = Long.parseLong(trimmed);
            Optional<AppUserRole> opt = appUserRoleRepository.findById(id);
            if (opt.isPresent()) return opt.get();
        } catch (NumberFormatException ignored) {}

        List<AppUserRole> all = appUserRoleRepository.findAll();
        for (AppUserRole r : all) {
            if (r.getGroupName() != null && r.getGroupName().equalsIgnoreCase(trimmed)) {
                return r;
            }
        }

        if (trimmed.equalsIgnoreCase("RIS_USERS")) {
            AppUserRole ris = new AppUserRole();
            ris.setGroupName("RIS_USERS");
            ris.setGroupDesc("Real IT Solutions standard users role with customized menu access");
            ris.setStatus("Active");
            return appUserRoleRepository.save(ris);
        }

        throw new ResourceNotFoundException("Role not found for: " + usrGrpStr);
    }

    /** Get all GrpMenuAccess records for a role, flat list ordered by item_seq */
    @GetMapping("getusracces1/{usr_grp}")
    public ResponseEntity<?> getallbyusrgrp(@PathVariable String usr_grp) {
        AppUserRole role = resolveRole(usr_grp);
        List<GrpMenuAccess> list = grpMenuAccessRepository.findAllByUsrGrp(role.getUsrGrp());
        return new ResponseEntity<>(list, HttpStatus.OK);
    }

    /** Get only sub-menu GrpMenuAccess entries for a given parent menu item */
    @GetMapping("/grpmenuandsubmenu/{menu_item_id}")
    public ResponseEntity<?> grpmenuaccess(@PathVariable Long menu_item_id) {
        List<GrpMenuAccess> submenu = grpMenuAccessRepository.findAllSubmenuByMenuitemid(menu_item_id);
        return new ResponseEntity<>(submenu, HttpStatus.OK);
    }

    /** Get sub-menu GrpMenuAccess entries for a given parent menu item and role */
    @GetMapping("/grpmenuandsubmenu/{menu_item_id}/{usr_grp}")
    public ResponseEntity<?> grpmenuaccessByRole(@PathVariable Long menu_item_id, @PathVariable String usr_grp) {
        AppUserRole role = resolveRole(usr_grp);
        List<GrpMenuAccess> submenu = grpMenuAccessRepository.findAllSubmenuByMenuId(menu_item_id, role.getUsrGrp());
        return new ResponseEntity<>(submenu, HttpStatus.OK);
    }

    /**
     * Bulk upsert (create or update) GrpMenuAccess permissions for a role.
     * Each item in the body should include gmenuid (menuItemId) and permission flags.
     */
    @PutMapping("/bulk-upsert-access/{usr_grp}")
    public ResponseEntity<?> bulkUpsertAccess(@PathVariable String usr_grp,
                                              @RequestBody List<GrpMenuAccess> items) {
        AppUserRole role = resolveRole(usr_grp);
        Long resolvedUsrGrp = role.getUsrGrp();

        List<GrpMenuAccess> saved = new ArrayList<>();
        for (GrpMenuAccess req : items) {
            Long menuId = req.getGmenuid();
            if (menuId == null && req.getMenuItemId() != null) {
                menuId = req.getMenuItemId().getMenuItemId();
            }
            if (menuId == null) continue;

            MenuDet menuDet = menuDetRepository.findById(menuId).orElse(null);
            if (menuDet == null) continue;

            GrpMenuAccess existing = grpMenuAccessRepository.findByUsrgrpAndMenuitemid(menuId, resolvedUsrGrp);
            if (existing == null) {
                existing = buildGrpMenuAccess(menuDet, role);
            }
            if (req.getMVisible() != null) existing.setMVisible(req.getMVisible());
            if (req.getMCreate() != null) existing.setMCreate(req.getMCreate());
            if (req.getMEdit() != null) existing.setMEdit(req.getMEdit());
            if (req.getMDelete() != null) existing.setMDelete(req.getMDelete());
            if (req.getMQuery() != null) existing.setMQuery(req.getMQuery());
            if (req.getMexport() != null) existing.setMexport(req.getMexport());
            if (req.getMAi() != null) existing.setMAi(req.getMAi());

            existing.setMenuItemDesc(menuDet.getMenuItemDesc());
            existing.setModuleName(menuDet.getModuleName());
            existing.setMain_menu_action_name(menuDet.getMain_menu_action_name());
            existing.setMain_menu_icon_name(menuDet.getMain_menu_icon_name());
            existing.setItemSeq(menuDet.getItemSeq());
            existing.setMenuId(menuDet.getMenuId());
            existing.setStatus(menuDet.getStatus());
            existing.setUpdatedAt(new Date());

            saved.add(grpMenuAccessRepository.save(existing));
        }
        if (userMenuAccessService != null) userMenuAccessService.invalidateAllCache();
        return new ResponseEntity<>(saved, HttpStatus.OK);
    }

    /** Get all root menus with their sub-menus (GrpMenuAccess hierarchy) */
    @GetMapping("/grpmenuandsubmenu")
    public ResponseEntity<?> GRPMENUACCESS() {
        List<GrpMenuAccess> root = grpMenuAccessRepository.findAllRoots();
        for (GrpMenuAccess rootItem : root) {
            List<GrpMenuAccess> menu = grpMenuAccessRepository.findById(
                    rootItem.getUsrGrp().getUsrGrp(),
                    rootItem.getMenuItemId().getMenuItemId());
            for (GrpMenuAccess g : menu) {
                List<GrpMenuAccess> allSubmenu = grpMenuAccessRepository
                        .findAllSubmenuByMenuId(g.getMenuItemId().getMenuItemId(), g.getUsrGrp().getUsrGrp());
                g.setSubMenus(allSubmenu);
            }
        }
        return new ResponseEntity<>(root, HttpStatus.OK);
    }

    /** Get a single GrpMenuAccess record by menu_item_id */
    @GetMapping("/getsec/{menu_item_id}")
    public ResponseEntity<?> getgrpmenuaccess(@PathVariable Long menu_item_id) {
        GrpMenuAccess get = grpMenuAccessRepository.findById1(menu_item_id);
        if (get == null) {
            throw new ResourceNotFoundException("No GrpMenuAccess found for menu_item_id: " + menu_item_id);
        }
        return new ResponseEntity<>(get, HttpStatus.OK);
    }

    /**
     * Add a menu + all its sub-menus to a role in one call.
     * Skips if the menu is already assigned to that role.
     */
    @PostMapping("/addgrpwithsubmenu")
    public ResponseEntity<?> adds(@RequestBody GrpMenuAccess g) {
        List<Object> list = new ArrayList<>();

        Optional<GrpMenuAccess> existing = grpMenuAccessRepository.findbygrpandmenuid(g.getGmenuid(), g.getGrpid());
        if (existing.isPresent()) {
            return new ResponseEntity<>("Menu already added to this role", HttpStatus.BAD_REQUEST);
        }

        AppUserRole appUserRole = appUserRoleRepository.findById(g.getGrpid())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found for id: " + g.getGrpid()));

        // Save root menu entry
        MenuDet rootMenu = menuDetRepository.findById(g.getGmenuid())
                .orElseThrow(() -> new ResourceNotFoundException("Menu not found for id: " + g.getGmenuid()));

        GrpMenuAccess rootEntry = buildGrpMenuAccess(rootMenu, appUserRole);
        GrpMenuAccess savedRoot = grpMenuAccessRepository.save(rootEntry);
        list.add(savedRoot);

        // Save all sub-menu entries
        List<MenuDet> submenus = menuDetRepository.findAllSubmenuByMenuId(g.getGmenuid());
        for (MenuDet sub : submenus) {
            GrpMenuAccess subEntry = buildGrpMenuAccess(sub, appUserRole);
            GrpMenuAccess savedSub = grpMenuAccessRepository.save(subEntry);
            list.add(savedSub);
        }

        return new ResponseEntity<>(list, HttpStatus.CREATED);
    }

    /** Add a single GrpMenuAccess record */
    @PostMapping("/singlegroup")
    public ResponseEntity<?> addsinglegroup(@RequestBody GrpMenuAccess grp) {
        MenuDet menu1 = menuDetRepository.findById(grp.getGmenuid())
                .orElseThrow(() -> new ResourceNotFoundException("Menu not found for id: " + grp.getGmenuid()));
        AppUserRole a = appUserRoleRepository.findById(grp.getGrpid())
                .orElseThrow(() -> new ResourceNotFoundException("Role not found for id: " + grp.getGrpid()));
        grp.setUsrGrp(a);
        grp.setMenuItemId(menu1);
        GrpMenuAccess save = grpMenuAccessRepository.save(grp);
        return new ResponseEntity<>(save, HttpStatus.CREATED);
    }

    /** Add multiple GrpMenuAccess records at once */
    @PostMapping("/group")
    public ResponseEntity<?> addgroupmenuaccess(@RequestBody List<GrpMenuAccess> grp) {
        for (GrpMenuAccess g : grp) {
            MenuDet menu1 = menuDetRepository.findById(g.getGmenuid())
                    .orElseThrow(() -> new ResourceNotFoundException("Menu not found for id: " + g.getGmenuid()));
            AppUserRole a = appUserRoleRepository.findById(g.getGrpid())
                    .orElseThrow(() -> new ResourceNotFoundException("Role not found for id: " + g.getGrpid()));
            g.setUsrGrp(a);
            g.setMenuItemId(menu1);
        }
        List<GrpMenuAccess> save = grpMenuAccessRepository.saveAll(grp);
        return new ResponseEntity<>(save, HttpStatus.CREATED);
    }

    /**
     * Update permissions for a specific menu item + role combination.
     * Called by the frontend Edit Mode save.
     */
    @PutMapping("/update/{menu_item_id}/{usr_grp}")
    public ResponseEntity<?> updateMenuGRPAccess(@PathVariable Long menu_item_id,
                                                  @PathVariable Long usr_grp,
                                                  @RequestBody GrpMenuAccess grpMenuAccess) {
        GrpMenuAccess g1 = grpMenuAccessRepository.findByUsrgrpAndMenuitemid(menu_item_id, usr_grp);
        if (g1 == null) {
            throw new ResourceNotFoundException(
                    "No GrpMenuAccess found for menu_item_id: " + menu_item_id + " and usr_grp: " + usr_grp);
        }
        g1.setMCreate(grpMenuAccess.getMCreate());
        g1.setMDelete(grpMenuAccess.getMDelete());
        g1.setMEdit(grpMenuAccess.getMEdit());
        g1.setMQuery(grpMenuAccess.getMQuery());
        g1.setMVisible(grpMenuAccess.getMVisible());
        g1.setIsdisable(grpMenuAccess.getIsdisable());
        g1.setItemSeq(grpMenuAccess.getItemSeq());
        g1.setMain_menu_action_name(grpMenuAccess.getMain_menu_action_name());
        g1.setMain_menu_icon_name(grpMenuAccess.getMain_menu_icon_name()); // fixed: was using action_name by mistake
        g1.setMenuId(grpMenuAccess.getMenuId());
        g1.setMenuItemDesc(grpMenuAccess.getMenuItemDesc());
        g1.setModuleName(grpMenuAccess.getModuleName());
        g1.setStatus(grpMenuAccess.getStatus());
        g1.setMexport(grpMenuAccess.getMexport());
        g1.setMAi(grpMenuAccess.getMAi());
        g1.setUpdatedAt(new Date());
        GrpMenuAccess updated = grpMenuAccessRepository.save(g1);
        return new ResponseEntity<>(updated, HttpStatus.OK);
    }

    /** Update permissions by usr_grp only (updates the first match — prefer /update/{menu_item_id}/{usr_grp}) */
    @PutMapping("/updatemenuaccess/{userId}")
    public ResponseEntity<?> updateMenuAccess(@PathVariable Long userId,
                                               @RequestBody GrpMenuAccess grpMenuAccess) {
        List<GrpMenuAccess> records = grpMenuAccessRepository.findAllByUsrGrp(userId);
        if (records == null || records.isEmpty()) {
            throw new ResourceNotFoundException("No GrpMenuAccess records found for usr_grp: " + userId);
        }
        // Update all records for this role
        for (GrpMenuAccess g1 : records) {
            g1.setMCreate(grpMenuAccess.getMCreate());
            g1.setMDelete(grpMenuAccess.getMDelete());
            g1.setMEdit(grpMenuAccess.getMEdit());
            g1.setMQuery(grpMenuAccess.getMQuery());
            g1.setMVisible(grpMenuAccess.getMVisible());
            g1.setMexport(grpMenuAccess.getMexport());
            g1.setMAi(grpMenuAccess.getMAi());
            g1.setUpdatedAt(new Date());
            grpMenuAccessRepository.save(g1);
        }
        return new ResponseEntity<>("Updated " + records.size() + " records", HttpStatus.OK);
    }

    /** Delete a GrpMenuAccess record by menu_item_id + usr_grp */
    @DeleteMapping("/deleteGrpMenuAcces/{menu_item_id}/{usr_grp}")
    public ResponseEntity<?> deleteGrpMenuAccess(@PathVariable Long menu_item_id,
                                                   @PathVariable Long usr_grp) {
        GrpMenuAccess grpMenuAccess = grpMenuAccessRepository.findByUsrgrpAndMenuitemid(menu_item_id, usr_grp);
        if (Objects.isNull(grpMenuAccess)) {
            throw new ResourceNotFoundException(
                    "No GrpMenuAccess found for menu_item_id: " + menu_item_id + " and usr_grp: " + usr_grp);
        }
        grpMenuAccessRepository.delete(grpMenuAccess);
        return new ResponseEntity<>("Deleted successfully", HttpStatus.OK);
    }

    /** Delete all GrpMenuAccess records for a role */
    @DeleteMapping("/deleteMenuAcces/{userId}")
    public ResponseEntity<?> deleteMenuAccess(@PathVariable Long userId) {
        List<GrpMenuAccess> records = grpMenuAccessRepository.findAllByUsrGrp(userId);
        if (records == null || records.isEmpty()) {
            throw new ResourceNotFoundException("No GrpMenuAccess records found for usr_grp: " + userId);
        }
        grpMenuAccessRepository.deleteAll(records);
        return new ResponseEntity<>("Deleted " + records.size() + " records", HttpStatus.OK);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // PRIVATE HELPERS
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Build a new GrpMenuAccess entry from a MenuDet and a role,
     * with all permissions enabled by default.
     */
    private GrpMenuAccess buildGrpMenuAccess(MenuDet menuDet, AppUserRole appUserRole) {
        GrpMenuAccess entry = new GrpMenuAccess();
        entry.setMenuItemId(menuDet);
        entry.setUsrGrp(appUserRole);
        entry.setItemSeq(menuDet.getItemSeq());
        entry.setMenuItemDesc(menuDet.getMenuItemDesc());
        entry.setModuleName(menuDet.getModuleName());
        entry.setStatus(menuDet.getStatus());
        entry.setMain_menu_action_name(menuDet.getMain_menu_action_name());
        entry.setMain_menu_icon_name(menuDet.getMain_menu_icon_name());
        entry.setMenuId(menuDet.getMenuId());
        entry.setMCreate("Y");
        entry.setMDelete("Y");
        entry.setMEdit("Y");
        entry.setMQuery("Y");
        entry.setMVisible("Y");
        entry.setMexport("Y");
        entry.setMAi("Y");
        entry.setIsdisable("true");
        entry.setCreatedAt(new Date());
        entry.setUpdatedAt(new Date());
        return entry;
    }
}