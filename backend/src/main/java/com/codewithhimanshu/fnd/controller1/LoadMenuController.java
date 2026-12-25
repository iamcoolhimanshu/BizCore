package com.codewithhimanshu.fnd.controller1;

import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.codewithhimanshu.fnd.entity1.GrpMenuAccess;
import com.codewithhimanshu.fnd.entity1.MenuDet;
import com.codewithhimanshu.fnd.repository1.GrpMenuAccessRepository;
import com.codewithhimanshu.fnd.repository1.MenuDetRepository;
import com.codewithhimanshu.users.entity.Role;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity1.AppUserRole;
import com.codewithhimanshu.users.repository1.AppUserRepository;
import com.codewithhimanshu.users.repository1.AppUserRoleRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

@RequestMapping(value = "/fndMenu", produces = MediaType.APPLICATION_JSON_VALUE)
@RestController
public class LoadMenuController {

	@Autowired
	private AppUserRoleRepository appUserRoleRepository;
	@Autowired
	private MenuDetRepository menuDetRepository;
	@Autowired
	private GrpMenuAccessRepository grpMenuAccessRepository;
	@Autowired
	private AppUserServiceImpl userService;

	@Autowired
	private AppUserRepository appUserRepository;

	@Autowired
	private com.codewithhimanshu.fnd.repository1.UserMenuAccessRepository userMenuAccessRepository;

	private static final Logger LOGGER = LoggerFactory.getLogger(LoadMenuController.class);

	/**
	 * Returns effective menu permissions for the currently logged-in user.
	 * Account ID 0 & 1, or Admin / Super Admin roles always receive full access.
	 */
	@GetMapping("/my-permissions")
	public ResponseEntity<?> getMyPermissions() {
		AppUser loggedInUser = userService.getLoggedInUser();
		Long accountId = loggedInUser.getAccount() != null ? loggedInUser.getAccount().getAccount_id() : null;
		Long usrGrp = loggedInUser.getUsrGrp() != null
				? loggedInUser.getUsrGrp().getUsrGrp()
				: (loggedInUser.getUsrGrpId() != null ? loggedInUser.getUsrGrpId() : 0L);
		String groupName = loggedInUser.getUsrGrp() != null && loggedInUser.getUsrGrp().getGroupName() != null
				? loggedInUser.getUsrGrp().getGroupName()
				: (loggedInUser.getUsrGrpName() != null ? loggedInUser.getUsrGrpName() : "");

		// Also inspect Spring Security Role set (e.g. USER, ADMIN, SUPER_ADMIN)
		List<String> userRoleNames = new ArrayList<>();
		if (loggedInUser.getRoles() != null) {
			for (Role r : loggedInUser.getRoles()) {
				if (r != null && r.getName() != null) {
					userRoleNames.add(r.getName().trim());
				}
			}
		}

		// Check if user belongs to RIS_USERS role or @dekatc.com pattern (himanshu@dekatc.com is strictly Admin)
		String userEmail = loggedInUser.getEmail() != null ? loggedInUser.getEmail().trim().toLowerCase() : "";
		boolean isHimanshuAdmin = userEmail.equalsIgnoreCase("himanshu@dekatc.com");
		boolean isDekatcDomain = !isHimanshuAdmin && userEmail.endsWith("@dekatc.com");
		boolean isRisRole = !isHimanshuAdmin && (groupName.equalsIgnoreCase("RIS_USERS")
				|| userRoleNames.stream().anyMatch(rn -> rn.equalsIgnoreCase("RIS_USERS") || rn.equalsIgnoreCase("ROLE_RIS_USERS")));
		boolean isRisGroup = isDekatcDomain || isRisRole;

		if (isHimanshuAdmin) {
			groupName = "Admin";
		} else if (isRisGroup) {
			groupName = "RIS_USERS";
			usrGrp = null; // force resolution to RIS_USERS group
		}
		if (!isDekatcDomain && groupName.trim().isEmpty() && !userRoleNames.isEmpty()) {
			groupName = userRoleNames.get(0);
		}
		if (!isDekatcDomain && groupName.trim().isEmpty() && loggedInUser.getRoleMasterName() != null) {
			groupName = loggedInUser.getRoleMasterName();
		}

		// If usrGrp FK is not set on AppUser (or isRisGroup), resolve AppUserRole by role/group name
		if (isRisGroup || usrGrp == null || usrGrp == 0L) {
			List<AppUserRole> allRoles = appUserRoleRepository.findAll();
			for (AppUserRole ar : allRoles) {
				if (ar.getGroupName() == null) continue;
				String gn = ar.getGroupName().trim();
				if (isRisGroup && gn.equalsIgnoreCase("RIS_USERS")) {
					usrGrp = ar.getUsrGrp();
					groupName = ar.getGroupName();
					break;
				}
				if (!isRisGroup && (gn.equalsIgnoreCase(groupName.trim())
						|| userRoleNames.stream().anyMatch(rn -> rn.equalsIgnoreCase(gn) || rn.equalsIgnoreCase("ROLE_" + gn)))) {
					usrGrp = ar.getUsrGrp();
					groupName = ar.getGroupName();
					break;
				}
			}
			// If RIS_USERS role doesn't exist yet in DB, create it
			if (isRisGroup && (usrGrp == null || usrGrp == 0L)) {
				AppUserRole ris = new AppUserRole();
				ris.setGroupName("RIS_USERS");
				ris.setGroupDesc("Real IT Solutions standard users role with customized menu access");
				ris.setStatus("Active");
				ris = appUserRoleRepository.save(ris);
				usrGrp = ris.getUsrGrp();
				groupName = ris.getGroupName();
			}
			// Fallback to "user" group if user has no explicit group and is not admin
			if (!isRisGroup && (usrGrp == null || usrGrp == 0L)) {
				for (AppUserRole ar : allRoles) {
					if (ar.getGroupName() != null && ar.getGroupName().trim().equalsIgnoreCase("user")) {
						usrGrp = ar.getUsrGrp();
						break;
					}
				}
			}
		}

		boolean hasAdminRole = !isRisGroup && (groupName.equalsIgnoreCase("Admin")
				|| groupName.equalsIgnoreCase("Super Admin")
				|| groupName.toUpperCase().contains("SUPER ADMIN")
				|| userRoleNames.stream().anyMatch(rn -> rn.equalsIgnoreCase("ADMIN")
						|| rn.equalsIgnoreCase("ROLE_ADMIN")
						|| rn.equalsIgnoreCase("SUPER_ADMIN")
						|| rn.equalsIgnoreCase("ROLE_SUPER_ADMIN")));

		boolean isSuperAccount = !isRisGroup && (accountId != null && accountId == 0L);
		boolean isAdminAccountWithoutUserRole = !isRisGroup && (accountId != null && accountId == 1L)
				&& (groupName.trim().isEmpty() || hasAdminRole);

		boolean isAdminOrSuper = isSuperAccount || hasAdminRole || isAdminAccountWithoutUserRole;

		Map<String, Object> response = new HashMap<>();
		response.put("isAdminOrSuper", isAdminOrSuper);
		response.put("accountId", accountId);
		response.put("usrGrp", usrGrp);
		response.put("roleName", isRisGroup ? "RIS_USERS" : groupName);

		if (isAdminOrSuper) {
			response.put("permissions", new ArrayList<>());
			return new ResponseEntity<>(response, HttpStatus.OK);
		}

		List<GrpMenuAccess> accessList = grpMenuAccessRepository.findAllByUsrGrp(usrGrp);

		// If RIS_USERS has no custom access entries yet, initialize from base user or all menus
		if (accessList.isEmpty() && isRisGroup && usrGrp != null) {
			Long defaultUserGrp = null;
			List<AppUserRole> allRoles = appUserRoleRepository.findAll();
			for (AppUserRole ar : allRoles) {
				if (ar.getGroupName() != null && ar.getGroupName().trim().equalsIgnoreCase("user")) {
					defaultUserGrp = ar.getUsrGrp();
					break;
				}
			}
			if (defaultUserGrp != null && !defaultUserGrp.equals(usrGrp)) {
				List<GrpMenuAccess> defaultUserAccess = grpMenuAccessRepository.findAllByUsrGrp(defaultUserGrp);
				if (!defaultUserAccess.isEmpty()) {
					AppUserRole risRoleObj = appUserRoleRepository.findById(usrGrp).orElse(null);
					for (GrpMenuAccess base : defaultUserAccess) {
						GrpMenuAccess clone = new GrpMenuAccess();
						clone.setUsrGrp(risRoleObj);
						clone.setMenuItemId(base.getMenuItemId());
						clone.setGmenuid(base.getGmenuid());
						clone.setMenuItemDesc(base.getMenuItemDesc());
						clone.setModuleName(base.getModuleName());
						clone.setMain_menu_action_name(base.getMain_menu_action_name());
						clone.setMain_menu_icon_name(base.getMain_menu_icon_name());
						clone.setStatus(base.getStatus());
						clone.setItemSeq(base.getItemSeq());
						clone.setMenuId(base.getMenuId());
						boolean isHrms = (base.getModuleName() != null && base.getModuleName().toUpperCase().contains("HRMS"))
								|| (base.getMain_menu_action_name() != null && base.getMain_menu_action_name().toLowerCase().contains("/hrms"));
						clone.setMVisible(isHrms ? "Y" : base.getMVisible());
						clone.setMCreate(base.getMCreate());
						clone.setMEdit(base.getMEdit());
						clone.setMDelete(base.getMDelete());
						clone.setMQuery(base.getMQuery());
						clone.setMexport(base.getMexport());
						clone.setMAi(base.getMAi());
						grpMenuAccessRepository.save(clone);
					}
					accessList = grpMenuAccessRepository.findAllByUsrGrp(usrGrp);
				}
			}
			if (accessList.isEmpty()) {
				List<MenuDet> allMenus = menuDetRepository.findAll();
				AppUserRole risRoleObj = appUserRoleRepository.findById(usrGrp).orElse(null);
				for (MenuDet m : allMenus) {
					GrpMenuAccess g = new GrpMenuAccess();
					g.setUsrGrp(risRoleObj);
					g.setMenuItemId(m);
					g.setGmenuid(m.getMenuItemId());
					g.setMenuItemDesc(m.getMenuItemDesc());
					g.setModuleName(m.getModuleName());
					g.setMain_menu_action_name(m.getMain_menu_action_name());
					g.setMain_menu_icon_name(m.getMain_menu_icon_name());
					g.setStatus(m.getStatus() != null ? m.getStatus() : "Enable");
					g.setItemSeq(m.getItemSeq());
					g.setMenuId(m.getMenuId());

					String mod = m.getModuleName() != null ? m.getModuleName().trim().toUpperCase() : "";
					String route = m.getMain_menu_action_name() != null ? m.getMain_menu_action_name().trim().toLowerCase() : "";
					boolean isHrmsOrUser = mod.contains("HRMS") || mod.contains("HR") || route.contains("/hrms");
					boolean isAdminMenu = route.contains("menu-access") || route.contains("systemsettings") || route.contains("setup") || route.contains("security");

					g.setMVisible((isHrmsOrUser && !isAdminMenu) ? "Y" : (isAdminMenu ? "N" : "Y"));
					g.setMCreate(!isAdminMenu ? "Y" : "N");
					g.setMEdit(!isAdminMenu ? "Y" : "N");
					g.setMDelete("N");
					g.setMQuery("Y");
					g.setMexport("Y");
					g.setMAi("Y");
					grpMenuAccessRepository.save(g);
				}
				accessList = grpMenuAccessRepository.findAllByUsrGrp(usrGrp);
			}
		}
		// Fetch user-level overrides for this user
		List<com.codewithhimanshu.fnd.entity1.UserMenuAccess> userOverrides = userMenuAccessRepository.findByUserId(loggedInUser.getUserId());
		Map<Long, com.codewithhimanshu.fnd.entity1.UserMenuAccess> userOverridesMap = new HashMap<>();
		for (com.codewithhimanshu.fnd.entity1.UserMenuAccess uo : userOverrides) {
			userOverridesMap.put(uo.getMenuId(), uo);
		}

		Map<Long, Map<String, Object>> permByMenuId = new LinkedHashMap<>();

		for (GrpMenuAccess g : accessList) {
			MenuDet det = g.getMenuItemId();
			Long mid = det != null ? det.getMenuItemId() : g.getGmenuid();
			if (mid == null) continue;

			Map<String, Object> item = new HashMap<>();
			item.put("menuItemId", mid);
			item.put("menuItemDesc", det != null && det.getMenuItemDesc() != null ? det.getMenuItemDesc() : g.getMenuItemDesc());
			item.put("moduleName", det != null && det.getModuleName() != null ? det.getModuleName() : g.getModuleName());
			item.put("route", det != null && det.getMain_menu_action_name() != null ? det.getMain_menu_action_name() : g.getMain_menu_action_name());
			String status = det != null && det.getStatus() != null ? det.getStatus() : g.getStatus();
			item.put("status", status);

			boolean isGloballyDisabled = "Disable".equalsIgnoreCase(status);
			com.codewithhimanshu.fnd.entity1.UserMenuAccess uo = userOverridesMap.get(mid);

			if (isGloballyDisabled) {
				// Priority 1: Global menu inactive -> strictly DENY
				item.put("mVisible", "N");
				item.put("mCreate", "N");
				item.put("mEdit", "N");
				item.put("mDelete", "N");
				item.put("mQuery", "N");
				item.put("mexport", "N");
				item.put("mAi", "N");
			} else if (uo != null && "DENY".equalsIgnoreCase(uo.getAccessType())) {
				// Priority 2: Explicit user DENY -> strictly DENY
				item.put("mVisible", "N");
				item.put("mCreate", "N");
				item.put("mEdit", "N");
				item.put("mDelete", "N");
				item.put("mQuery", "N");
				item.put("mexport", "N");
				item.put("mAi", "N");
			} else if (uo != null && "ALLOW".equalsIgnoreCase(uo.getAccessType())) {
				// Priority 3: Explicit user ALLOW -> ALLOW
				item.put("mVisible", "Y");
				item.put("mCreate", uo.getMCreate() != null ? uo.getMCreate() : "Y");
				item.put("mEdit", uo.getMEdit() != null ? uo.getMEdit() : "Y");
				item.put("mDelete", uo.getMDelete() != null ? uo.getMDelete() : "N");
				item.put("mQuery", uo.getMQuery() != null ? uo.getMQuery() : "Y");
				item.put("mexport", uo.getMexport() != null ? uo.getMexport() : "Y");
				item.put("mAi", uo.getMAi() != null ? uo.getMAi() : "Y");
			} else {
				// Priority 4: Inherit role-level permission
				item.put("mVisible", g.getMVisible());
				item.put("mCreate", g.getMCreate());
				item.put("mEdit", g.getMEdit());
				item.put("mDelete", g.getMDelete());
				item.put("mQuery", g.getMQuery());
				item.put("mexport", g.getMexport());
				item.put("mAi", g.getMAi());
			}
			permByMenuId.put(mid, item);
		}

		// Also include any menu that has explicit user ALLOW even if missing from role access list
		for (com.codewithhimanshu.fnd.entity1.UserMenuAccess uo : userOverrides) {
			if (!permByMenuId.containsKey(uo.getMenuId()) && "ALLOW".equalsIgnoreCase(uo.getAccessType())) {
				MenuDet det = menuDetRepository.findById(uo.getMenuId()).orElse(null);
				if (det != null) {
					String status = det.getStatus() != null ? det.getStatus() : "Enable";
					boolean isGloballyDisabled = "Disable".equalsIgnoreCase(status);
					Map<String, Object> item = new HashMap<>();
					item.put("menuItemId", det.getMenuItemId());
					item.put("menuItemDesc", det.getMenuItemDesc());
					item.put("moduleName", det.getModuleName());
					item.put("route", det.getMain_menu_action_name());
					item.put("status", status);
					if (isGloballyDisabled) {
						item.put("mVisible", "N");
						item.put("mCreate", "N");
						item.put("mEdit", "N");
						item.put("mDelete", "N");
						item.put("mQuery", "N");
						item.put("mexport", "N");
						item.put("mAi", "N");
					} else {
						item.put("mVisible", "Y");
						item.put("mCreate", uo.getMCreate() != null ? uo.getMCreate() : "Y");
						item.put("mEdit", uo.getMEdit() != null ? uo.getMEdit() : "Y");
						item.put("mDelete", uo.getMDelete() != null ? uo.getMDelete() : "N");
						item.put("mQuery", uo.getMQuery() != null ? uo.getMQuery() : "Y");
						item.put("mexport", uo.getMexport() != null ? uo.getMexport() : "Y");
						item.put("mAi", uo.getMAi() != null ? uo.getMAi() : "Y");
					}
					permByMenuId.put(det.getMenuItemId(), item);
				}
			}
		}

		response.put("permissions", new ArrayList<>(permByMenuId.values()));
		return new ResponseEntity<>(response, HttpStatus.OK);
	}

//	GROUP MENU ACCESS MENU LOAD BY USER
	@GetMapping("/menuloadbyuser")
	public ResponseEntity<?> setmenuforuser() {
		
		AppUser loggedInUser = userService.getLoggedInUser();
//		Long usrGrp = loggedInUser.getUsrGrp().getUsrGrp();
		
		Long usrgrp = loggedInUser.getUsrGrp() != null
		        ? loggedInUser.getUsrGrp().getUsrGrp()
		        : 0L;

		String userEmail = loggedInUser.getEmail() != null ? loggedInUser.getEmail().trim().toLowerCase() : "";
		boolean isHimanshuAdmin = userEmail.equalsIgnoreCase("himanshu@dekatc.com");
		boolean isDekatcDomain = !isHimanshuAdmin && userEmail.endsWith("@dekatc.com");
		boolean isRisRole = !isHimanshuAdmin && ((loggedInUser.getUsrGrp() != null && "RIS_USERS".equalsIgnoreCase(loggedInUser.getUsrGrp().getGroupName()))
				|| "RIS_USERS".equalsIgnoreCase(loggedInUser.getRoleMasterName())
				|| (loggedInUser.getRoles() != null && loggedInUser.getRoles().stream().anyMatch(r -> r != null && r.getName() != null && (r.getName().equalsIgnoreCase("RIS_USERS") || r.getName().equalsIgnoreCase("ROLE_RIS_USERS")))));
		if (isDekatcDomain || isRisRole) {
			List<AppUserRole> allRoles = appUserRoleRepository.findAll();
			for (AppUserRole ar : allRoles) {
				if (ar.getGroupName() != null && ar.getGroupName().trim().equalsIgnoreCase("RIS_USERS")) {
					usrgrp = ar.getUsrGrp();
					break;
				}
			}
		}

		List<GrpMenuAccess> root = grpMenuAccessRepository.findAllRootsByMenuId(usrgrp);
		
		for (int i = 0; i < root.size(); i++) {

			// find menu item id by menu id =0
			List<GrpMenuAccess> menu = grpMenuAccessRepository.findById(root.get(i).getUsrGrp().getUsrGrp(),
					root.get(i).getMenuItemId().getMenuItemId());  // menuItem id will be unique
			
//			for (GrpMenuAccess g : menu) {
//				List<GrpMenuAccess> allSubmenu = grpMenuAccessRepository
//						.findAllSubmenuByMenuIdWithStatus(g.getMenuItemId().getMenuItemId(), 
//						 g.getUsrGrp().getUsrGrp()); // find																								
//				g.setSubMenus(allSubmenu);
//			}
			
			for (GrpMenuAccess g : menu) {

			    g.setMenuItemDesc(g.getMenuItemId().getMenuItemDesc());
			    g.setMain_menu_action_name(g.getMenuItemId().getMain_menu_action_name());
			    g.setMain_menu_icon_name(g.getMenuItemId().getMain_menu_icon_name());
			    g.setModuleName(g.getMenuItemId().getModuleName());
			    g.setItemSeq(g.getMenuItemId().getItemSeq());

			    List<GrpMenuAccess> allSubmenu =
			        grpMenuAccessRepository.findAllSubmenuByMenuIdWithStatus(
			            g.getMenuItemId().getMenuItemId(),
			            g.getUsrGrp().getUsrGrp()
			        );

			    g.setSubMenus(allSubmenu);
			}		

		}
		return new ResponseEntity<>(root, HttpStatus.OK);
	}

//		GET LIST OF TABLE
	@GetMapping("/loadcolumn/{TABLE_NAME}")
	public List<Object> getcolumnname(@PathVariable Object TABLE_NAME) {
		List<Object> colun = menuDetRepository.findcolumnbytablename(TABLE_NAME);

		return colun;

	}

//	GET LIST OF USRGRP
	@GetMapping("/listofusrgrp")
	public ResponseEntity<?> listofusrgrp() {
		AppUser loggedInUser = userService.getLoggedInUser();
		Long usrGrp = loggedInUser.getUsrGrp() != null ? loggedInUser.getUsrGrp().getUsrGrp() : 0L;
		String userEmail = loggedInUser.getEmail() != null ? loggedInUser.getEmail().trim().toLowerCase() : "";
		boolean isHimanshuAdmin = userEmail.equalsIgnoreCase("himanshu@dekatc.com");
		boolean isDekatcDomain = !isHimanshuAdmin && userEmail.endsWith("@dekatc.com");
		boolean isRisRole = !isHimanshuAdmin && ((loggedInUser.getUsrGrp() != null && "RIS_USERS".equalsIgnoreCase(loggedInUser.getUsrGrp().getGroupName()))
				|| "RIS_USERS".equalsIgnoreCase(loggedInUser.getRoleMasterName())
				|| (loggedInUser.getRoles() != null && loggedInUser.getRoles().stream().anyMatch(r -> r != null && r.getName() != null && (r.getName().equalsIgnoreCase("RIS_USERS") || r.getName().equalsIgnoreCase("ROLE_RIS_USERS")))));
		if (isDekatcDomain || isRisRole) {
			List<AppUserRole> allRoles = appUserRoleRepository.findAll();
			for (AppUserRole ar : allRoles) {
				if (ar.getGroupName() != null && ar.getGroupName().trim().equalsIgnoreCase("RIS_USERS")) {
					usrGrp = ar.getUsrGrp();
					break;
				}
			}
		}

		List<GrpMenuAccess> root = grpMenuAccessRepository.findAllRootsByMenuId(usrGrp);
		return new ResponseEntity<>(root, HttpStatus.OK);

	}

//	GET LIST OF USRGRP
	@GetMapping("/getuser/{user_id}")
	public ResponseEntity<?> getuser(@PathVariable Long user_id) {

		AppUser root = appUserRepository.findById(user_id).orElseThrow(null);
		return new ResponseEntity<>(root, HttpStatus.OK);

	}

//	SINK GRPMENU ACCESS TO SEC MENU DET SUBMENU BY PASSING GMENUID
	@PutMapping("/sink/{gmenuid}")
	public ResponseEntity<?> adds(
			@PathVariable Long gmenuid,
			@RequestBody GrpMenuAccess gr) {

		List<Object> list = new ArrayList<>();
		MenuDet formenu = menuDetRepository.findById(gmenuid).orElseThrow(null);

		List<GrpMenuAccess> all = grpMenuAccessRepository.findByGrpAndMenuid1(formenu.getMenuItemId());

		for (GrpMenuAccess a : all) {

			a.setMenuItemId(formenu);
			a.setItemSeq(formenu.getItemSeq());
			a.setMenuItemDesc(formenu.getMenuItemDesc());
			a.setModuleName(formenu.getModuleName());
			a.setStatus(formenu.getStatus());
			a.setMain_menu_action_name(formenu.getMain_menu_action_name());
			a.setMain_menu_icon_name(formenu.getMain_menu_icon_name());
			a.setMenuId(formenu.getMenuId());
			GrpMenuAccess save = grpMenuAccessRepository.save(a);
			list.add(save);
		}

		List<MenuDet> submenu = menuDetRepository.findAllSubmenuByMenuId(gmenuid);
		for (int i = 0; i < submenu.size(); i++) {
			MenuDet m = menuDetRepository.findById(submenu.get(i).getMenuItemId()).orElseThrow(null);
			List<GrpMenuAccess> li = grpMenuAccessRepository.findlist(m.getMenuItemId());

			if (li.isEmpty()) {
				List<GrpMenuAccess> grp = grpMenuAccessRepository.findAllById(gmenuid);

				for (GrpMenuAccess a : grp) {
					AppUserRole app = appUserRoleRepository.findById(a.getUsrGrp().getUsrGrp()).orElseThrow(null);
					gr.setUsrGrp(app);
					gr.setMenuItemId(m);

					gr.setItemSeq(m.getItemSeq());
					gr.setMenuItemDesc(m.getMenuItemDesc());
					gr.setModuleName(m.getModuleName());
					gr.setStatus(m.getStatus());
					gr.setMain_menu_action_name(m.getMain_menu_action_name());
					gr.setMain_menu_icon_name(m.getMain_menu_icon_name());
					gr.setMenuId(m.getMenuId());

					gr.setMCreate("true");
					gr.setMDelete("true");
					gr.setMEdit("true");
					gr.setMQuery("true");
					gr.setMVisible("true");
					gr.setIsdisable("true");
					gr.setMexport("true");
					gr.setMAi("true");

					gr.setCreatedAt(new Date());
					gr.setUpdatedAt(new Date());

					GrpMenuAccess save2 = grpMenuAccessRepository.save(gr);
					list.add(save2);
				}

			}

			else {
				for (GrpMenuAccess g : li) {

					g.setMenuItemId(m);

					g.setItemSeq(m.getItemSeq());
					g.setMenuItemDesc(m.getMenuItemDesc());
					g.setModuleName(m.getModuleName());
					g.setStatus(m.getStatus());
					g.setMain_menu_action_name(m.getMain_menu_action_name());
					g.setMain_menu_icon_name(m.getMain_menu_icon_name());
					g.setMenuId(m.getMenuId());

					GrpMenuAccess save1 = grpMenuAccessRepository.save(g);
					list.add(save1);
				}
			}
		}

		return new ResponseEntity<>(list, HttpStatus.CREATED);

	}

//	COMPLETED
//	SINK GRPMENU ACCESS FROM MENU DET BY PASSING MENU ITEM ID OF MENU BY LOGIN USER
	@PutMapping("/sink1/{gmenuid}")
	public ResponseEntity<?> sink(@PathVariable Long gmenuid, @RequestBody GrpMenuAccess gr) {

		AppUser loggedInUser = userService.getLoggedInUser();
		Long usrGrp = loggedInUser.getUsrGrp().getUsrGrp();

		List<Object> list = new ArrayList<>();
		MenuDet formenu = menuDetRepository.findById(gmenuid).orElseThrow(null);

		GrpMenuAccess a = grpMenuAccessRepository.findAllRootsByMenuIdAndGrp(gmenuid, usrGrp);
		if (a != null) {

			a.setMenuItemId(formenu);
			a.setItemSeq(formenu.getItemSeq());
			a.setMenuItemDesc(formenu.getMenuItemDesc());
			a.setModuleName(formenu.getModuleName());
			a.setStatus(formenu.getStatus());
			a.setMain_menu_action_name(formenu.getMain_menu_action_name());
			a.setMain_menu_icon_name(formenu.getMain_menu_icon_name());
			a.setMenuId(formenu.getMenuId());
			GrpMenuAccess save = grpMenuAccessRepository.save(a);
			list.add(save);

			List<MenuDet> submenu = menuDetRepository.findAllSubmenuByMenuId(gmenuid);
			for (int i = 0; i < submenu.size(); i++) {
				MenuDet m = menuDetRepository.findById(submenu.get(i).getMenuItemId()).orElseThrow(null);
//			List<GrpMenuAccess> listofsubmenu = grpMenuAccessRepository.findAllSubmenuByMenuitemidAndUsrGrp(gmenuid,usrGrp);
//			for (int j = 0; j < listofsubmenu.size(); j++) {
				GrpMenuAccess g = grpMenuAccessRepository.findById2(m.getMenuItemId(), usrGrp);
				if (g != null) {

					g.setMenuItemId(m);

					g.setItemSeq(m.getItemSeq());
					g.setMenuItemDesc(m.getMenuItemDesc());
					g.setModuleName(m.getModuleName());
					g.setStatus(m.getStatus());
					g.setMain_menu_action_name(m.getMain_menu_action_name());
					g.setMain_menu_icon_name(m.getMain_menu_icon_name());
					g.setMenuId(m.getMenuId());

					GrpMenuAccess save1 = grpMenuAccessRepository.save(g);
					list.add(save1);
				} else {

					AppUserRole app = appUserRoleRepository.findById(usrGrp).orElseThrow(null);
					gr.setUsrGrp(app);
					gr.setMenuItemId(m);

					gr.setItemSeq(m.getItemSeq());
					gr.setMenuItemDesc(m.getMenuItemDesc());
					gr.setModuleName(m.getModuleName());
					gr.setStatus(m.getStatus());
					gr.setMain_menu_action_name(m.getMain_menu_action_name());
					gr.setMain_menu_icon_name(m.getMain_menu_icon_name());
					gr.setMenuId(m.getMenuId());

					gr.setMCreate("true");
					gr.setMDelete("true");
					gr.setMEdit("true");
					gr.setMQuery("true");
					gr.setMVisible("true");
					gr.setIsdisable("true");
					gr.setMexport("true");
					gr.setMAi("true");

					gr.setCreatedAt(new Date());
					gr.setUpdatedAt(new Date());

					GrpMenuAccess save2 = grpMenuAccessRepository.save(gr);
					list.add(save2);

				}

			}

//		}
		} else {
			return new ResponseEntity<>(HttpStatus.BAD_REQUEST);

		}

		return new ResponseEntity<>(list, HttpStatus.CREATED);
	}

//	 DELETE MENU AND SUBMENU  INCLUDING GRPMENU ACCESS by menuItemId
	@DeleteMapping("/DelMenuWithSub/{menu_item_id}")
	public void delete(@PathVariable Long menu_item_id) {
			
		// delete submenu
		List<MenuDet> submenu = menuDetRepository.findAllSubmenuByMenuId(menu_item_id);
		for (int i = 0; i < submenu.size(); i++) {
			MenuDet m = menuDetRepository.findById(submenu.get(i).getMenuItemId()).orElseThrow(null);
			List<GrpMenuAccess> li = grpMenuAccessRepository.findlist(m.getMenuItemId());
			
			for(GrpMenuAccess g:li) {
				grpMenuAccessRepository.delete(g);
			}
			menuDetRepository.delete(m);
		}
		
		//delete menu
	       MenuDet formenu = menuDetRepository.findById(menu_item_id).orElseThrow(null);
			
			List<GrpMenuAccess> all = grpMenuAccessRepository.findByGrpAndMenuid1(formenu.getMenuItemId());

			for (GrpMenuAccess a : all) {
				grpMenuAccessRepository.delete(a);
			}
			
			menuDetRepository.delete(formenu);
	}

	// DELETE MENU AND SUBMENU IN GRP MENU ACCESS BY MENU ITEM ID
	@DeleteMapping("/DelMenu_WithSub1/{menu_item_id}/{usrGrp}")
	public void deletemenuandsubmenu(@PathVariable Long menu_item_id, @PathVariable Long usrGrp) {
		// delete submenu
		List<GrpMenuAccess> li = grpMenuAccessRepository.findAllSubmenuByMenuId(menu_item_id, usrGrp);		
		for (GrpMenuAccess g : li) {
			grpMenuAccessRepository.delete(g);
		}
		
		// delete menu			
		GrpMenuAccess all = grpMenuAccessRepository.findSingle(usrGrp, menu_item_id);			
		grpMenuAccessRepository.delete(all);
	}
}
