package com.codewithhimanshu.dynamicform.service;

import com.codewithhimanshu.dynamicform.dto.DynamicModuleDiscoveryDto;
import com.codewithhimanshu.fnd.entity1.MenuDet;
import com.codewithhimanshu.fnd.repository1.MenuDetRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class DynamicModuleDiscoveryService {

    private final MenuDetRepository menuDetRepository;

    /**
     * Discovers all modules and screens dynamically from the database menu registry (MenuDet).
     * If the database registry is being initialized, it also complements with the primary core modules
     * to guarantee all standard and custom enterprise modules are discoverable.
     */
    public List<DynamicModuleDiscoveryDto> discoverModules() {
        Map<String, DynamicModuleDiscoveryDto> moduleMap = new LinkedHashMap<>();

        // Standard seed of all core SureCRM modules to ensure rich defaults
        initCoreModuleCatalog(moduleMap);

        // Supplement and dynamically discover from active MenuDet table
        try {
            List<MenuDet> dbMenus = menuDetRepository.findAll();
            if (dbMenus != null) {
                for (MenuDet m : dbMenus) {
                    String modName = m.getModuleName();
                    if (modName == null || modName.trim().isEmpty()) {
                        continue;
                    }
                    modName = modName.trim();
                    String modKey = modName.toLowerCase().replaceAll("[^a-z0-9]", "-");

                    DynamicModuleDiscoveryDto dto = moduleMap.get(modKey);
                    if (dto == null) {
                        dto = DynamicModuleDiscoveryDto.builder()
                                .moduleId(modKey)
                                .moduleName(modName)
                                .category("Registered Module")
                                .icon(m.getMain_menu_icon_name() != null ? m.getMain_menu_icon_name() : "Layers")
                                .supportedForms(new ArrayList<>())
                                .build();
                        moduleMap.put(modKey, dto);
                    }

                    String itemDesc = m.getMenuItemDesc();
                    if (itemDesc != null && !itemDesc.trim().isEmpty()) {
                        String formKey = itemDesc.trim().toLowerCase().replaceAll("[^a-z0-9]", "_") + "_form";
                        boolean exists = dto.getSupportedForms().stream()
                                .anyMatch(f -> f.getFormName().equalsIgnoreCase(itemDesc.trim()));
                        if (!exists) {
                            dto.getSupportedForms().add(DynamicModuleDiscoveryDto.FormScreenInfo.builder()
                                    .formKey(formKey)
                                    .formName(itemDesc.trim() + " Form")
                                    .entityName(itemDesc.trim().replaceAll("\\s+", ""))
                                    .route(m.getMain_menu_action_name() != null ? m.getMain_menu_action_name() : "/" + modKey)
                                    .build());
                        }
                    }
                }
            }
        } catch (Exception ex) {
            log.warn("Could not query MenuDetRepository for module discovery: {}", ex.getMessage());
        }

        return new ArrayList<>(moduleMap.values());
    }

    private void initCoreModuleCatalog(Map<String, DynamicModuleDiscoveryDto> map) {
        addModule(map, "customer", "Customer", "CRM", "PeopleAlt", Arrays.asList(
                new DynamicModuleDiscoveryDto.FormScreenInfo("customer_intake", "Customer Master Intake", "Customer", "/customers"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("customer_kyc", "Customer KYC & Compliance", "Customer", "/customers"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("customer_credit", "Customer Credit Terms", "Customer", "/customers")
        ));
        addModule(map, "supplier", "Supplier", "Procurement", "Store", Arrays.asList(
                new DynamicModuleDiscoveryDto.FormScreenInfo("supplier_intake", "Supplier Profile Form", "Supplier", "/supplier-portal"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("supplier_onboarding", "Supplier Onboarding & AML", "Supplier", "/supplier-portal")
        ));
        addModule(map, "product", "Product", "Master Data", "Inventory2", Arrays.asList(
                new DynamicModuleDiscoveryDto.FormScreenInfo("product_master", "Product Catalog Form", "Product", "/product"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("product_specs", "Product Specifications Form", "Product", "/product"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("product_pricing", "Product Pricing & Tax Form", "Product", "/product")
        ));
        addModule(map, "employee", "Employee", "HRMS", "Badge", Arrays.asList(
                new DynamicModuleDiscoveryDto.FormScreenInfo("employee_onboarding", "Employee Profile Form", "Employee", "/users"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("employee_payroll", "Employee Benefits & Statutory", "Employee", "/users")
        ));
        addModule(map, "procurement", "Procurement", "Supply Chain", "ShoppingCart", Arrays.asList(
                new DynamicModuleDiscoveryDto.FormScreenInfo("purchase_requisition", "Purchase Requisition (PR)", "PurchaseRequisition", "/procurement"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("purchase_order", "Purchase Order (PO)", "PurchaseOrder", "/procurement"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("rfq_form", "Request for Quotation (RFQ)", "RFQ", "/procurement")
        ));
        addModule(map, "inventory", "Inventory", "Supply Chain", "Warehouse", Arrays.asList(
                new DynamicModuleDiscoveryDto.FormScreenInfo("goods_receipt", "Goods Receipt Note (GRN)", "GRN", "/inventory"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("stock_transfer", "Stock Transfer Form", "StockTransfer", "/inventory"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("cycle_counting", "Cycle Counting Form", "CycleCount", "/cycle-counting")
        ));
        addModule(map, "sales", "Sales", "CRM", "TrendingUp", Arrays.asList(
                new DynamicModuleDiscoveryDto.FormScreenInfo("lead_form", "Lead Capture Form", "Lead", "/leads"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("deal_form", "Opportunity / Deal Form", "Deal", "/deals"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("sales_quote", "Sales Quotation Form", "Quote", "/quotes"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("sales_order", "Sales Order Form", "SalesOrder", "/salesorder")
        ));
        addModule(map, "service", "Service Management", "Operations", "MiscellaneousServices", Arrays.asList(
                new DynamicModuleDiscoveryDto.FormScreenInfo("service_ticket", "Service Request Ticket", "ServiceTicket", "/service-management"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("service_job_card", "Service Job Card", "ServiceJobCard", "/service-management"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("warranty_claim", "Warranty Claim Form", "WarrantyClaim", "/warranty")
        ));
        addModule(map, "work_order", "Work Order", "Manufacturing", "PrecisionManufacturing", Arrays.asList(
                new DynamicModuleDiscoveryDto.FormScreenInfo("work_order_intake", "Work Order Planning", "WorkOrder", "/pipeline/work-order"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("work_order_execution", "Work Order Execution Card", "WorkOrder", "/pipeline/work-order")
        ));
        addModule(map, "hrms", "HRMS", "Human Resources", "Groups", Arrays.asList(
                new DynamicModuleDiscoveryDto.FormScreenInfo("leave_request", "Leave Request Form", "LeaveRequest", "/hrms"),
                new DynamicModuleDiscoveryDto.FormScreenInfo("appraisal_form", "Performance Appraisal Form", "Appraisal", "/hrms")
        ));
    }

    private void addModule(Map<String, DynamicModuleDiscoveryDto> map, String id, String name, String category, String icon, List<DynamicModuleDiscoveryDto.FormScreenInfo> forms) {
        map.put(id, DynamicModuleDiscoveryDto.builder()
                .moduleId(id)
                .moduleName(name)
                .category(category)
                .icon(icon)
                .supportedForms(new ArrayList<>(forms))
                .build());
    }
}
