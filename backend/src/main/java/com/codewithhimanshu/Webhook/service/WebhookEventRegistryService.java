package com.codewithhimanshu.Webhook.service;

import com.codewithhimanshu.Webhook.dto.WebhookEventDefinition;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class WebhookEventRegistryService {

    private final Map<String, WebhookEventDefinition> registry = new ConcurrentHashMap<>();

    private static Map<String, Object> mapOf(Object... entries) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < entries.length; i += 2) {
            if (i + 1 < entries.length) {
                map.put(String.valueOf(entries[i]), entries[i + 1]);
            }
        }
        return map;
    }

    @PostConstruct
    public void init() {
        // --- CRM Module ---
        register(WebhookEventDefinition.builder()
                .eventType("lead.created")
                .eventName("Lead Created")
                .module("CRM")
                .category("Leads")
                .description("Triggered whenever a prospective customer lead is captured or imported into SureCRM.")
                .triggerSource("com.codewithhimanshu.demo.Services.LeadsService")
                .isActive(true)
                .samplePayload(buildLeadSample("lead.created"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("lead.updated")
                .eventName("Lead Updated")
                .module("CRM")
                .category("Leads")
                .description("Triggered when lead details, status, scoring or assignment changes.")
                .triggerSource("com.codewithhimanshu.demo.Services.LeadsService")
                .isActive(true)
                .samplePayload(buildLeadSample("lead.updated"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("lead.deleted")
                .eventName("Lead Deleted")
                .module("CRM")
                .category("Leads")
                .description("Triggered when a lead is deleted or purged from the CRM database.")
                .triggerSource("com.codewithhimanshu.demo.Services.LeadsService")
                .isActive(true)
                .samplePayload(mapOf("event", "lead.deleted", "id", 101, "timestamp", LocalDateTime.now().toString()))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("deal.created")
                .eventName("Deal / Opportunity Created")
                .module("CRM")
                .category("Deals")
                .description("Triggered when a new sales deal or pipeline opportunity is registered.")
                .triggerSource("com.codewithhimanshu.demo.Controllers.DealsController")
                .isActive(true)
                .samplePayload(buildDealSample("deal.created"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("deal.updated")
                .eventName("Deal Updated")
                .module("CRM")
                .category("Deals")
                .description("Triggered when a deal stage, expected revenue, or close date is modified.")
                .triggerSource("com.codewithhimanshu.demo.Controllers.DealsController")
                .isActive(true)
                .samplePayload(buildDealSample("deal.updated"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("deal.closed")
                .eventName("Deal Closed (Won / Lost)")
                .module("CRM")
                .category("Deals")
                .description("Triggered when a deal transitions to Closed-Won or Closed-Lost.")
                .triggerSource("com.codewithhimanshu.demo.Controllers.DealsController")
                .isActive(true)
                .samplePayload(buildDealSample("deal.closed"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("contact.created")
                .eventName("Contact Created")
                .module("CRM")
                .category("Contacts")
                .description("Triggered when a customer contact profile is added.")
                .triggerSource("com.codewithhimanshu.customer.service.CustomerServiceImpl")
                .isActive(true)
                .samplePayload(mapOf("event", "contact.created", "contactId", 501, "name", "Sarah Jenkins", "email", "sarah@acme.corp", "phone", "+1-555-0199"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("contact.updated")
                .eventName("Contact Updated")
                .module("CRM")
                .category("Contacts")
                .description("Triggered when customer contact details are updated.")
                .triggerSource("com.codewithhimanshu.customer.service.CustomerServiceImpl")
                .isActive(true)
                .samplePayload(mapOf("event", "contact.updated", "contactId", 501, "name", "Sarah Jenkins", "updatedField", "email"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("contact.deleted")
                .eventName("Contact Deleted")
                .module("CRM")
                .category("Contacts")
                .description("Triggered when a contact is removed.")
                .triggerSource("com.codewithhimanshu.customer.service.CustomerServiceImpl")
                .isActive(true)
                .samplePayload(mapOf("event", "contact.deleted", "contactId", 501))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("company.created")
                .eventName("Company Account Created")
                .module("CRM")
                .category("Accounts")
                .description("Triggered when a new business account or organization is registered.")
                .triggerSource("com.codewithhimanshu.customer.service.CustomerServiceImpl")
                .isActive(true)
                .samplePayload(mapOf("event", "company.created", "companyId", 902, "companyName", "Acme Logistics Ltd", "industry", "Supply Chain"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("company.updated")
                .eventName("Company Account Updated")
                .module("CRM")
                .category("Accounts")
                .description("Triggered when corporate metadata, billing address, or tax ID is modified.")
                .triggerSource("com.codewithhimanshu.customer.service.CustomerServiceImpl")
                .isActive(true)
                .samplePayload(mapOf("event", "company.updated", "companyId", 902, "companyName", "Acme Logistics Ltd", "creditLimit", 50000))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("task.created")
                .eventName("CRM Task Created")
                .module("CRM")
                .category("Activities")
                .description("Triggered when a follow-up task, call reminder, or to-do is created.")
                .triggerSource("com.codewithhimanshu.demo.Services.ActivityService")
                .isActive(true)
                .samplePayload(mapOf("event", "task.created", "taskId", 330, "title", "Follow-up on enterprise demo", "priority", "HIGH", "dueDate", "2026-11-12"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("task.completed")
                .eventName("CRM Task Completed")
                .module("CRM")
                .category("Activities")
                .description("Triggered when a task is marked as finished.")
                .triggerSource("com.codewithhimanshu.demo.Services.ActivityService")
                .isActive(true)
                .samplePayload(mapOf("event", "task.completed", "taskId", 330, "completedBy", "Admin"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("meeting.created")
                .eventName("Meeting Scheduled")
                .module("CRM")
                .category("Meetings")
                .description("Triggered when a client discovery meeting or demo is booked.")
                .triggerSource("com.codewithhimanshu.meeting.service.MeetingService")
                .isActive(true)
                .samplePayload(mapOf("event", "meeting.created", "meetingId", 771, "subject", "Contract Architecture Review", "scheduledAt", "2026-11-10T14:00:00"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("meeting.updated")
                .eventName("Meeting Updated")
                .module("CRM")
                .category("Meetings")
                .description("Triggered when meeting schedule or participants change.")
                .triggerSource("com.codewithhimanshu.meeting.service.MeetingService")
                .isActive(true)
                .samplePayload(mapOf("event", "meeting.updated", "meetingId", 771, "status", "RESCHEDULED"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("invoice.created")
                .eventName("Invoice Created")
                .module("CRM")
                .category("Billing")
                .description("Triggered when a customer invoice is generated.")
                .triggerSource("com.codewithhimanshu.ReceivableInvoice.service.ReceivableInvoiceService")
                .isActive(true)
                .samplePayload(mapOf("event", "invoice.created", "invoiceNo", "INV-2026-9041", "amount", 14500.00, "currency", "USD", "customerId", 204))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("invoice.paid")
                .eventName("Invoice Paid")
                .module("CRM")
                .category("Billing")
                .description("Triggered when customer payment is credited against an invoice.")
                .triggerSource("com.codewithhimanshu.ReceivableInvoice.service.ReceivableInvoiceService")
                .isActive(true)
                .samplePayload(mapOf("event", "invoice.paid", "invoiceNo", "INV-2026-9041", "amountPaid", 14500.00, "status", "SETTLED"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("all")
                .eventName("All Events (Wildcard)")
                .module("CRM")
                .category("System")
                .description("Subscribes endpoint to every outbound system event across all modules.")
                .triggerSource("com.codewithhimanshu.Webhook.service.Webhook_Service")
                .isActive(true)
                .samplePayload(mapOf("event", "wildcard.ping", "timestamp", LocalDateTime.now().toString()))
                .build());

        // --- Inventory Management Module ---
        register(WebhookEventDefinition.builder()
                .eventType("inventory.stock.updated")
                .eventName("Inventory Stock Level Updated")
                .module("Inventory Management")
                .category("Stock Movement")
                .description("Triggered whenever available, on-hand, or safety stock quantities change across warehouse locations.")
                .triggerSource("com.codewithhimanshu.inventory.service.FifoInventoryService")
                .isActive(true)
                .samplePayload(buildStockSample("inventory.stock.updated"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("inventory.grn.completed")
                .eventName("Goods Receipt Note (GRN) Completed")
                .module("Inventory Management")
                .category("Receiving")
                .description("Triggered when a supplier GRN is inspected, accepted, and booked into physical warehouse inventory.")
                .triggerSource("com.codewithhimanshu.inventory.service.InvGrnService")
                .isActive(true)
                .samplePayload(buildGrnSample("inventory.grn.completed"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("inventory.adjustment.completed")
                .eventName("Stock Adjustment Completed")
                .module("Inventory Management")
                .category("Audit & Cycle Count")
                .description("Triggered upon posting physical audit variances, spoilage write-offs, or cycle count discrepancies.")
                .triggerSource("com.codewithhimanshu.inventory.service.InvCycleCountService")
                .isActive(true)
                .samplePayload(mapOf("event", "inventory.adjustment.completed", "adjustmentId", "ADJ-2026-081", "warehouseId", 12, "reason", "Physical Cycle Count Reconcile", "netVarianceQty", -5))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("inventory.transfer.completed")
                .eventName("Inter-Org Transfer Completed")
                .module("Inventory Management")
                .category("Internal Transfers")
                .description("Triggered when an inter-facility stock transfer is receipted at destination warehouse.")
                .triggerSource("com.codewithhimanshu.inventory.service.InvInterOrgTransferService")
                .isActive(true)
                .samplePayload(mapOf("event", "inventory.transfer.completed", "transferOrderNo", "TO-88402", "sourceWarehouse", "WH-Central", "destinationWarehouse", "WH-Retail-North", "itemsCount", 4, "status", "RECEIVED"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("inventory.putaway.completed")
                .eventName("Putaway Confirmed")
                .module("Inventory Management")
                .category("Warehouse Operations")
                .description("Triggered when received goods are moved from staging dock and confirmed into designated bin/rack locations.")
                .triggerSource("com.codewithhimanshu.inventory.service.InvPutawayService")
                .isActive(true)
                .samplePayload(mapOf("event", "inventory.putaway.completed", "putawayTaskId", "PUT-1092", "zone", "ZONE-A", "binCode", "BIN-A-04-12", "itemId", 8044, "quantity", 50))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("inventory.stock.reserved")
                .eventName("Stock Reserved for Order")
                .module("Inventory Management")
                .category("Allocation")
                .description("Triggered when inventory is soft-allocated or hard-allocated against a confirmed sales order.")
                .triggerSource("com.codewithhimanshu.inventory.so.workflow.service.SOWorkflowService")
                .isActive(true)
                .samplePayload(mapOf("event", "inventory.stock.reserved", "orderNumber", "SO-2026-5501", "sku", "SKU-SOLAR-PANEL-350W", "reservedQty", 20, "warehouse", "WH-Dallas"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("inventory.stock.released")
                .eventName("Reserved Stock Released")
                .module("Inventory Management")
                .category("Allocation")
                .description("Triggered when an allocated order is canceled or partially unallocated back into free stock.")
                .triggerSource("com.codewithhimanshu.inventory.so.workflow.service.SOWorkflowService")
                .isActive(true)
                .samplePayload(mapOf("event", "inventory.stock.released", "orderNumber", "SO-2026-5501", "sku", "SKU-SOLAR-PANEL-350W", "releasedQty", 20))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("inventory.stock.dispatched")
                .eventName("Stock Picked & Dispatched")
                .module("Inventory Management")
                .category("Outbound Logistics")
                .description("Triggered when outbound order items pass packing verification and depart warehouse gate.")
                .triggerSource("com.codewithhimanshu.inventory.service.InvShipmentService")
                .isActive(true)
                .samplePayload(mapOf("event", "inventory.stock.dispatched", "shipmentId", "SHP-9921", "carrier", "FedEx Freight", "waybill", "FX-88912301", "palletCount", 2))
                .build());

        // --- Sales Order Module ---
        register(WebhookEventDefinition.builder()
                .eventType("salesorder.created")
                .eventName("Sales Order Placed")
                .module("Sales Order")
                .category("Orders")
                .description("Triggered when a customer places a sales order via portal, EDI, or manual entry.")
                .triggerSource("com.codewithhimanshu.inventory.so.workflow.service.SOWorkflowService")
                .isActive(true)
                .samplePayload(mapOf("event", "salesorder.created", "orderId", 1204, "orderNumber", "SO-2026-5501", "customerName", "Apex Industrial Solutions", "totalAmount", 18750.00))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("salesorder.confirmed")
                .eventName("Sales Order Confirmed")
                .module("Sales Order")
                .category("Orders")
                .description("Triggered when credit verification and inventory allocation approve order for fulfillment.")
                .triggerSource("com.codewithhimanshu.inventory.so.workflow.service.SOWorkflowService")
                .isActive(true)
                .samplePayload(mapOf("event", "salesorder.confirmed", "orderNumber", "SO-2026-5501", "status", "CONFIRMED", "promisedDeliveryDate", "2026-11-20"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("salesorder.dispatched")
                .eventName("Sales Order Dispatched")
                .module("Sales Order")
                .category("Orders")
                .description("Triggered when dispatch documents are generated and cargo departs facility.")
                .triggerSource("com.codewithhimanshu.inventory.so.workflow.service.SOWorkflowService")
                .isActive(true)
                .samplePayload(mapOf("event", "salesorder.dispatched", "orderNumber", "SO-2026-5501", "status", "DISPATCHED", "trackingCode", "TRK-990144"))
                .build());

        // --- Procurement Module ---
        register(WebhookEventDefinition.builder()
                .eventType("procurement.po.created")
                .eventName("Purchase Order Created")
                .module("Procurement")
                .category("Purchasing")
                .description("Triggered when an authorized requisition is converted into an active vendor PO.")
                .triggerSource("com.codewithhimanshu.inventory.service.PurchaseOrderService")
                .isActive(true)
                .samplePayload(mapOf("event", "procurement.po.created", "poNumber", "PO-2026-3011", "supplierName", "Global Steel Works", "totalCost", 34200.00))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("procurement.po.approved")
                .eventName("Purchase Order Approved")
                .module("Procurement")
                .category("Purchasing")
                .description("Triggered when management/finance approval completes PO release.")
                .triggerSource("com.codewithhimanshu.inventory.service.PurchaseOrderService")
                .isActive(true)
                .samplePayload(mapOf("event", "procurement.po.approved", "poNumber", "PO-2026-3011", "approvedBy", "Finance VP", "status", "APPROVED"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("procurement.rfq.published")
                .eventName("RFQ Published")
                .module("Procurement")
                .category("Sourcing")
                .description("Triggered when a Request For Quotation is broadcasted to eligible suppliers.")
                .triggerSource("com.codewithhimanshu.inventory.service.RfqService")
                .isActive(true)
                .samplePayload(mapOf("event", "procurement.rfq.published", "rfqCode", "RFQ-2026-004", "title", "Raw Lithium Ion Cells Tier-1", "biddingClosesAt", "2026-11-30"))
                .build());

        // --- Finance Module ---
        register(WebhookEventDefinition.builder()
                .eventType("finance.invoice.posted")
                .eventName("Financial Invoice Posted")
                .module("Finance")
                .category("General Ledger")
                .description("Triggered when customer or vendor invoices post debits and credits to the Chart of Accounts.")
                .triggerSource("com.codewithhimanshu.ReceivableInvoice.service.ReceivableInvoiceService")
                .isActive(true)
                .samplePayload(mapOf("event", "finance.invoice.posted", "voucherNumber", "VCH-2026-118", "glAccountDebit", "1100-AR", "glAccountCredit", "4000-REVENUE", "amount", 14500.00))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("finance.payment.received")
                .eventName("Customer Payment Received")
                .module("Finance")
                .category("Cash & Bank")
                .description("Triggered when a bank transaction matches and reconciles incoming wire or EFT payment.")
                .triggerSource("com.codewithhimanshu.bank.service.BankTransactionService")
                .isActive(true)
                .samplePayload(mapOf("event", "finance.payment.received", "txnRef", "WIRE-9923841", "amount", 14500.00, "bankAccount", "Citibank Operational", "status", "RECONCILED"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("finance.gl.entry.created")
                .eventName("GL Journal Entry Created")
                .module("Finance")
                .category("General Ledger")
                .description("Triggered when a double-entry general ledger journal entry is recorded.")
                .triggerSource("com.codewithhimanshu.gl.service.GlJournalService")
                .isActive(true)
                .samplePayload(mapOf("event", "finance.gl.entry.created", "journalId", 4018, "period", "2026-11", "totalDebit", 25000.00, "totalCredit", 25000.00))
                .build());

        // --- Payments Module ---
        register(WebhookEventDefinition.builder()
                .eventType("payment.initiated")
                .eventName("Payment Initiated")
                .module("Payments")
                .category("Payment Gateway")
                .description("Triggered when a payment transaction is initiated via Stripe, Razorpay, or Bank Gateway.")
                .triggerSource("com.codewithhimanshu.Payment.service.PaymentService")
                .isActive(true)
                .samplePayload(mapOf("event", "payment.initiated", "paymentId", "PAY-2026-7890", "amount", 1250.00, "currency", "USD", "gateway", "Stripe"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("payment.completed")
                .eventName("Payment Completed")
                .module("Payments")
                .category("Payment Gateway")
                .description("Triggered when external gateway confirms capture and settlement.")
                .triggerSource("com.codewithhimanshu.Payment.service.PaymentService")
                .isActive(true)
                .samplePayload(mapOf("event", "payment.completed", "paymentId", "PAY-2026-7890", "status", "SUCCESS", "gatewayRef", "ch_3Nk8192X", "settledAmount", 1250.00))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("payment.failed")
                .eventName("Payment Failed")
                .module("Payments")
                .category("Payment Gateway")
                .description("Triggered when credit card is declined or payment gateway returns failure code.")
                .triggerSource("com.codewithhimanshu.Payment.service.PaymentService")
                .isActive(true)
                .samplePayload(mapOf("event", "payment.failed", "paymentId", "PAY-2026-7890", "errorCode", "INSUFFICIENT_FUNDS", "status", "DECLINED"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("payment.refunded")
                .eventName("Payment Refunded")
                .module("Payments")
                .category("Payment Gateway")
                .description("Triggered when a customer refund or chargeback reversal is processed.")
                .triggerSource("com.codewithhimanshu.Payment.service.PaymentService")
                .isActive(true)
                .samplePayload(mapOf("event", "payment.refunded", "refundId", "RF-5509", "originalPaymentId", "PAY-2026-7890", "amount", 1250.00))
                .build());

        // --- Transportation Management (TMS) Module ---
        register(WebhookEventDefinition.builder()
                .eventType("tms.shipment.booked")
                .eventName("Shipment Booked")
                .module("Transportation Management")
                .category("Freight Operations")
                .description("Triggered when a freight consignment is assigned to carrier fleet or 3PL partner.")
                .triggerSource("com.codewithhimanshu.tms.service.TmsShipmentService")
                .isActive(true)
                .samplePayload(mapOf("event", "tms.shipment.booked", "consignmentNo", "CON-2026-901", "carrier", "Schneider National", "origin", "Chicago DC", "destination", "Dallas Hub"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("tms.dispatch.assigned")
                .eventName("Carrier Dispatch Assigned")
                .module("Transportation Management")
                .category("Freight Operations")
                .description("Triggered when driver, tractor, and trailer assignment is scheduled.")
                .triggerSource("com.codewithhimanshu.tms.service.TmsDispatchService")
                .isActive(true)
                .samplePayload(mapOf("event", "tms.dispatch.assigned", "dispatchNo", "DSP-4011", "driverName", "Marcus Vance", "vehiclePlate", "IL-TRK-8812"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("tms.delivery.completed")
                .eventName("Proof of Delivery (e-POD) Completed")
                .module("Transportation Management")
                .category("Last Mile")
                .description("Triggered when consignee signs e-POD mobile glass and delivery status is confirmed.")
                .triggerSource("com.codewithhimanshu.tms.service.TmsDeliveryProofService")
                .isActive(true)
                .samplePayload(mapOf("event", "tms.delivery.completed", "consignmentNo", "CON-2026-901", "recipientSignature", "https://surecrm.cdn/signatures/sig-901.png", "deliveredAt", LocalDateTime.now().toString()))
                .build());

        // --- SFA ↔ DMS Integration Events ---
        register(WebhookEventDefinition.builder()
                .eventType("dms.dealer.updated")
                .eventName("Dealer Master Updated")
                .module("DMS")
                .category("Network Operations")
                .description("Triggered when a dealer record, credit limit, or operating status changes.")
                .triggerSource("com.codewithhimanshu.dms.service.DmsServiceImpl")
                .isActive(true)
                .samplePayload(mapOf("event", "dms.dealer.updated", "dealerCode", "DLR-METRO-01", "operatingStatus", "ACTIVE", "creditLimit", 150000.00))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("dms.stock.updated")
                .eventName("Dealer Stock Updated")
                .module("DMS")
                .category("Inventory Control")
                .description("Triggered when inventory balance or reservation shifts for a dealer SKU.")
                .triggerSource("com.codewithhimanshu.dms.service.DmsServiceImpl")
                .isActive(true)
                .samplePayload(mapOf("event", "dms.stock.updated", "skuCode", "SKU-PWR-DRILL-01", "quantityAvailable", 20, "warehouseLocation", "Central Bay 14"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("dms.order.allocated")
                .eventName("Distribution Order Allocated")
                .module("DMS")
                .category("Order Fulfillment")
                .description("Triggered when warehouse allocates inventory against an SFA secondary sales order.")
                .triggerSource("com.codewithhimanshu.dms.service.DmsServiceImpl")
                .isActive(true)
                .samplePayload(mapOf("event", "dms.order.allocated", "orderNumber", "SO-DMS-8801", "sfaOrderNumber", "SFA-ORD-000842", "newStatus", "ALLOCATED"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("dms.order.dispatched")
                .eventName("Distribution Order Dispatched")
                .module("DMS")
                .category("Order Fulfillment")
                .description("Triggered when goods leave warehouse and tracking number is issued.")
                .triggerSource("com.codewithhimanshu.dms.service.DmsServiceImpl")
                .isActive(true)
                .samplePayload(mapOf("event", "dms.order.dispatched", "orderNumber", "SO-DMS-8801", "sfaOrderNumber", "SFA-ORD-000842", "trackingNumber", "TRK-FEDEX-9921", "newStatus", "DISPATCHED"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("dms.order.invoiced")
                .eventName("Order Tax Invoiced")
                .module("DMS")
                .category("Order Fulfillment")
                .description("Triggered when final commercial tax invoice is generated for an order.")
                .triggerSource("com.codewithhimanshu.dms.service.DmsServiceImpl")
                .isActive(true)
                .samplePayload(mapOf("event", "dms.order.invoiced", "orderNumber", "SO-DMS-8801", "sfaOrderNumber", "SFA-ORD-000842", "invoiceNumber", "INV-2026-9041", "newStatus", "INVOICED"))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("sfa.order.submitted")
                .eventName("Field Sales Order Submitted")
                .module("SFA")
                .category("Field Execution")
                .description("Triggered when field sales rep submits a confirmed order at an outlet visit.")
                .triggerSource("com.codewithhimanshu.fsa.service.FsaOrderService")
                .isActive(true)
                .samplePayload(mapOf("event", "sfa.order.submitted", "sfaOrderNumber", "SFA-ORD-000842", "dealerCode", "DLR-METRO-01", "netAmount", 4590.00))
                .build());

        register(WebhookEventDefinition.builder()
                .eventType("sfa.payment.collected")
                .eventName("Field Cash/Cheque Payment Collected")
                .module("SFA")
                .category("Field Collections")
                .description("Triggered when payment is received from a retail outlet in the field.")
                .triggerSource("com.codewithhimanshu.fsa.service.FsaPaymentFollowupService")
                .isActive(true)
                .samplePayload(mapOf("event", "sfa.payment.collected", "paymentReference", "PAY-FSA-881", "outletCode", "OUT-NORTH-1029", "amount", 1250.00))
                .build());
    }

    public void register(WebhookEventDefinition def) {
        registry.put(def.getEventType(), def);
    }

    public List<WebhookEventDefinition> getAllEvents() {
        return new ArrayList<>(registry.values());
    }

    public WebhookEventDefinition getEvent(String eventType) {
        return registry.get(eventType);
    }

    public Map<String, List<WebhookEventDefinition>> getEventsGroupedByModule() {
        Map<String, List<WebhookEventDefinition>> grouped = new LinkedHashMap<>();
        for (WebhookEventDefinition def : registry.values()) {
            grouped.computeIfAbsent(def.getModule(), k -> new ArrayList<>()).add(def);
        }
        return grouped;
    }

    public Map<String, Object> getSamplePayload(String eventType) {
        WebhookEventDefinition def = registry.get(eventType);
        if (def != null && def.getSamplePayload() != null) {
            return def.getSamplePayload();
        }
        return mapOf("event", eventType, "timestamp", LocalDateTime.now().toString(), "data", mapOf("id", 1, "test", true));
    }

    private Map<String, Object> buildLeadSample(String event) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("event", event);
        m.put("eventId", "EVT-LD-20261105-001");
        m.put("timestamp", LocalDateTime.now().toString());
        Map<String, Object> lead = new LinkedHashMap<>();
        lead.put("id", 42);
        lead.put("leadName", "Alexandra Thorne");
        lead.put("companyName", "Nexus Energy Corp");
        lead.put("email", "alexandra.thorne@nexusenergy.io");
        lead.put("phone", "+1 (415) 890-2300");
        lead.put("leadScore", 94);
        lead.put("leadScoreLabel", "HOT");
        lead.put("leadSource", "Enterprise Webhook Partner Ingest");
        lead.put("country", "United States");
        m.put("data", lead);
        return m;
    }

    private Map<String, Object> buildDealSample(String event) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("event", event);
        m.put("eventId", "EVT-DL-20261105-002");
        m.put("timestamp", LocalDateTime.now().toString());
        Map<String, Object> deal = new LinkedHashMap<>();
        deal.put("id", 89);
        deal.put("dealName", "Enterprise Fleet IoT Telemetry Contract");
        deal.put("amount", 285000.00);
        deal.put("stage", "Proposal / Review");
        deal.put("probability", 80);
        deal.put("closeDate", "2026-12-15");
        m.put("data", deal);
        return m;
    }

    private Map<String, Object> buildStockSample(String event) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("event", event);
        m.put("eventId", "EVT-STK-20261105-003");
        m.put("timestamp", LocalDateTime.now().toString());
        Map<String, Object> stock = new LinkedHashMap<>();
        stock.put("sku", "INV-MTR-SOL-450W");
        stock.put("itemName", "High Efficiency Bifacial Solar Module 450W");
        stock.put("warehouseCode", "WH-CENTRAL-01");
        stock.put("onHandQuantity", 1250);
        stock.put("allocatedQuantity", 200);
        stock.put("availableQuantity", 1050);
        stock.put("unitOfMeasure", "PCS");
        stock.put("unitCost", 115.50);
        m.put("data", stock);
        return m;
    }

    private Map<String, Object> buildGrnSample(String event) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("event", event);
        m.put("eventId", "EVT-GRN-20261105-004");
        m.put("timestamp", LocalDateTime.now().toString());
        Map<String, Object> grn = new LinkedHashMap<>();
        grn.put("grnNumber", "GRN-2026-00482");
        grn.put("purchaseOrderNo", "PO-2026-3011");
        grn.put("supplierName", "Global Steel Works");
        grn.put("warehouse", "Central Distribution Facility");
        grn.put("inspectionStatus", "PASSED_100_PCT");
        grn.put("acceptedItemsCount", 18);
        grn.put("totalReceivedQty", 4500);
        m.put("data", grn);
        return m;
    }
}
