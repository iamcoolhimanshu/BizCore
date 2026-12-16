import { SWITCH_MODULES, MODULE_MENUS } from "./navigationConfig";

export const SETUP_MENU_ITEMS = [
  { label: "Users", route: "/users", moduleName: "Setup" },
  { label: "Alerts", route: "/alerts", moduleName: "Setup" },
  { label: "Approval Hierarchy", route: "/approval-hierarchy", moduleName: "Setup" },
  { label: "Approval Level", route: "/level-master", moduleName: "Setup" },
  { label: "Approval Role", route: "/role-master", moduleName: "Setup" },
  { label: "Business Unit", route: "/business-unit", moduleName: "Setup" },
  { label: "Calendar Rules", route: "/calendar-rules", moduleName: "Setup" },
  { label: "Currency Settings", route: "/currency-settings", moduleName: "Setup" },
  { label: "Customers", route: "/customers", moduleName: "Setup" },
  { label: "Department", route: "/department", moduleName: "Setup" },
  { label: "Document Sequence", route: "/document-sequence", moduleName: "Setup" },
  { label: "Geography", route: "/geography", moduleName: "Setup" },
  { label: "Lead & Deal Template For Mobile App", route: "/lead-deal-template", moduleName: "Setup" },
  { label: "Lead Sources", route: "/lead-source", moduleName: "Setup" },
  { label: "Meeting Plugins", route: "/partner-portal", moduleName: "Setup" },
  { label: "Menu Access Control", route: "/menu-access-control", moduleName: "Setup" },
  { label: "Pipeline Setup", route: "/pipeline", moduleName: "Setup" },
  { label: "Tasks", route: "/tasks", moduleName: "Setup" },
  { label: "Templates", route: "/templates", moduleName: "Setup" },
  { label: "Time Zone", route: "/timezone-settings", moduleName: "Setup" },
  { label: "Upload Management", route: "/upload-management", moduleName: "Setup" },
  { label: "Webhook", route: "/webhook", moduleName: "Setup" },
];

/**
 * Collects every menu item across BizCore's 3 modules (Enterprise Sales, Retail Sales, Marketing)
 * and Setup items, deduplicated by route + name, formatted for /api1/sync-app-menus.
 */
export function buildAllApplicationMenus() {
  const seen = new Set();
  const list = [];
  let seq = 1;

  for (const mod of SWITCH_MODULES) {
    const modConfig = MODULE_MENUS[mod.id];
    const menus = modConfig?.menus || [];
    for (const m of menus) {
      const route = (m.route || "").trim();
      const name = (m.name || "").trim();
      if (!name) continue;
      const key = `${route.toLowerCase()}::${name.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({
        menuItemDesc: name,
        moduleName: mod.label || mod.id,
        main_menu_action_name: route,
        main_menu_icon_name: m.id || "",
        itemSeq: seq++,
        menuId: 0,
        status: "Enable",
      });
    }
  }

  for (const s of SETUP_MENU_ITEMS) {
    const route = (s.route || "").trim();
    const name = (s.label || "").trim();
    const key = `${route.toLowerCase()}::${name.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    list.push({
      menuItemDesc: name,
      moduleName: s.moduleName || "Setup",
      main_menu_action_name: route,
      main_menu_icon_name: "",
      itemSeq: seq++,
      menuId: 0,
      status: "Enable",
    });
  }

  return list;
}
