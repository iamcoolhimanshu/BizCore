package com.codewithhimanshu.customer.service;

import com.codewithhimanshu.customer.entity.Customer;
import com.codewithhimanshu.customer.repository.CustomerRepository;
import com.codewithhimanshu.demo.Entity.Leads;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.regex.Pattern;

@Service
public class CustomerServiceImpl implements CustomerService {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@(.+)$");

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired(required = false)
    private AppUserService appUserService;

    @Autowired(required = false)
    private JdbcTemplate jdbcTemplate;

    private Long getUserId() {
        if (appUserService != null) {
            try {
                return appUserService.getLoggedInUserId();
            } catch (Exception ignored) {
            }
        }
        return 1L;
    }

    private Long getAccountId() {
        if (appUserService != null) {
            try {
                return appUserService.getLoggedInUserAccountId();
            } catch (Exception ignored) {
            }
        }
        return null;
    }

    private synchronized String generateNextCustomerCode() {
        try {
            Long nextSeq = customerRepository.getNextSequenceVal();
            if (nextSeq == null || nextSeq <= 0) {
                nextSeq = customerRepository.count() + 1;
            }
            String code = String.format("CUST-%04d", nextSeq);
            // Verify uniqueness
            int loopCount = 0;
            while (customerRepository.findByCustomerId(code).isPresent() && loopCount < 100) {
                nextSeq++;
                code = String.format("CUST-%04d", nextSeq);
                loopCount++;
            }
            return code;
        } catch (Exception e) {
            return "CUST-" + System.currentTimeMillis() % 100000;
        }
    }

    private void validateCustomer(Customer customer, Long excludeId) {
        // Auto-derive customer name if not provided directly
        if (customer.getCustomerName() == null || customer.getCustomerName().trim().isEmpty()) {
            if (customer.getSiteName() != null && !customer.getSiteName().trim().isEmpty()) {
                customer.setCustomerName(customer.getSiteName().trim());
            } else if (customer.getFirstName() != null && !customer.getFirstName().trim().isEmpty()) {
                String full = customer.getFirstName().trim() + (customer.getLastName() != null ? " " + customer.getLastName().trim() : "");
                customer.setCustomerName(full.trim());
            } else if (customer.getSpocName() != null && !customer.getSpocName().trim().isEmpty()) {
                customer.setCustomerName(customer.getSpocName().trim());
            } else if (customer.getCompanyName() != null && !customer.getCompanyName().trim().isEmpty()) {
                customer.setCustomerName(customer.getCompanyName().trim());
            } else {
                customer.setCustomerName("Customer " + (System.currentTimeMillis() % 10000));
            }
        }

        if (customer.getEmail() != null) {
            customer.setEmail(customer.getEmail().trim());
        }

        if (customer.getPhone() != null) {
            customer.setPhone(customer.getPhone().trim());
        }

        if (customer.getGstNumber() != null) {
            customer.setGstNumber(customer.getGstNumber().trim().toUpperCase());
        }

        if (customer.getPanNumber() != null) {
            customer.setPanNumber(customer.getPanNumber().trim().toUpperCase());
        }

        if (customer.getTaxCategory() != null) {
            customer.setTaxCategory(customer.getTaxCategory().trim().toUpperCase());
        }
    }

    private void applyAddressSync(Customer customer) {
        if (Boolean.TRUE.equals(customer.getSameAsBilling())) {
            customer.setShippingAddress(customer.getBillingAddress());
            customer.setShippingCity(customer.getBillingCity());
            customer.setShippingState(customer.getBillingState());
            customer.setShippingCountry(customer.getBillingCountry());
            customer.setShippingZip(customer.getBillingZip());
        }
    }

    @Override
    @Transactional
    public Customer createCustomer(Customer customer) {
        validateCustomer(customer, null);

        if (customer.getCustomerId() == null || customer.getCustomerId().trim().isEmpty()) {
            String nextCode = generateNextCustomerCode();
            customer.setCustomerId(nextCode);
            if (customer.getCustomerCode() == null || customer.getCustomerCode().trim().isEmpty()) {
                customer.setCustomerCode(nextCode);
            }
        }

        if (customer.getCustomerStatus() == null || customer.getCustomerStatus().trim().isEmpty()) {
            customer.setCustomerStatus("Active");
        }

        if (customer.getCustomerType() == null || customer.getCustomerType().trim().isEmpty()) {
            customer.setCustomerType("Business");
        }

        if (customer.getCustomerSource() == null || customer.getCustomerSource().trim().isEmpty()) {
            customer.setCustomerSource("Manual");
        }

        if (customer.getCurrency() == null || customer.getCurrency().trim().isEmpty()) {
            customer.setCurrency("INR");
        }

        if (customer.getCreditLimit() == null) {
            customer.setCreditLimit(BigDecimal.ZERO);
        }

        if (customer.getCreditDays() == null) {
            customer.setCreditDays(30);
        }

        if (customer.getManualHold() == null) {
            customer.setManualHold(false);
        }

        if (customer.getCreditHoldStatus() == null || customer.getCreditHoldStatus().isBlank()) {
            customer.setCreditHoldStatus(Boolean.TRUE.equals(customer.getManualHold()) ? "HOLD" : "AVAILABLE");
        }

        if (customer.getAutoSendInvoice() == null) {
            customer.setAutoSendInvoice(false);
        }

        if (customer.getContactPerson() == null || customer.getContactPerson().isBlank()) {
            if (customer.getSpocName() != null && !customer.getSpocName().isBlank()) {
                customer.setContactPerson(customer.getSpocName().trim());
            } else if (customer.getFirstName() != null) {
                String full = customer.getFirstName().trim() + (customer.getLastName() != null ? " " + customer.getLastName().trim() : "");
                customer.setContactPerson(full.trim());
            }
        }
        if (customer.getCompanyName() == null || customer.getCompanyName().isBlank()) {
            if (customer.getSiteName() != null && !customer.getSiteName().isBlank()) {
                customer.setCompanyName(customer.getSiteName().trim());
            }
        }
        if (customer.getSiteAddress() != null && !customer.getSiteAddress().isBlank()) {
            if (customer.getBillingAddress() == null || customer.getBillingAddress().isBlank()) {
                customer.setBillingAddress(customer.getSiteAddress().trim());
            }
            if (customer.getShippingAddress() == null || customer.getShippingAddress().isBlank()) {
                customer.setShippingAddress(customer.getSiteAddress().trim());
            }
        }
        if (customer.getAlternatePhone() == null || customer.getAlternatePhone().isBlank()) {
            if (customer.getWhatsappPhone() != null && !customer.getWhatsappPhone().isBlank()) {
                customer.setAlternatePhone(customer.getWhatsappPhone().trim());
            }
        }

        applyAddressSync(customer);

        Long userId = getUserId();
        customer.setCreatedBy(userId);
        customer.setUpdatedBy(userId);
        customer.setAccountId(getAccountId());

        return customerRepository.save(customer);
    }

    @Override
    @Transactional
    public Customer updateCustomer(Long id, Customer updated) {
        Customer existing = customerRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Customer not found with id: " + id));

        validateCustomer(updated, id);

        existing.setCustomerName(updated.getCustomerName().trim());
        existing.setCompanyName(updated.getCompanyName());
        existing.setCustomerType(updated.getCustomerType() != null ? updated.getCustomerType() : existing.getCustomerType());
        existing.setCustomerStatus(updated.getCustomerStatus() != null ? updated.getCustomerStatus() : existing.getCustomerStatus());
        existing.setCustomerSource(updated.getCustomerSource() != null ? updated.getCustomerSource() : existing.getCustomerSource());

        existing.setContactPerson(updated.getContactPerson());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setAlternatePhone(updated.getAlternatePhone());
        existing.setWebsite(updated.getWebsite());

        existing.setBillingAddress(updated.getBillingAddress());
        existing.setBillingCity(updated.getBillingCity());
        existing.setBillingState(updated.getBillingState());
        existing.setBillingCountry(updated.getBillingCountry());
        existing.setBillingZip(updated.getBillingZip());

        existing.setSameAsBilling(updated.getSameAsBilling());
        if (Boolean.TRUE.equals(updated.getSameAsBilling())) {
            existing.setShippingAddress(updated.getBillingAddress());
            existing.setShippingCity(updated.getBillingCity());
            existing.setShippingState(updated.getBillingState());
            existing.setShippingCountry(updated.getBillingCountry());
            existing.setShippingZip(updated.getBillingZip());
        } else {
            existing.setShippingAddress(updated.getShippingAddress());
            existing.setShippingCity(updated.getShippingCity());
            existing.setShippingState(updated.getShippingState());
            existing.setShippingCountry(updated.getShippingCountry());
            existing.setShippingZip(updated.getShippingZip());
        }

        existing.setIndustry(updated.getIndustry());
        existing.setGstNumber(updated.getGstNumber());
        existing.setPanNumber(updated.getPanNumber());
        existing.setRegistrationNumber(updated.getRegistrationNumber());
        existing.setCustomerCategory(updated.getCustomerCategory());
        existing.setCustomerSegment(updated.getCustomerSegment());

        existing.setAccountOwner(updated.getAccountOwner());
        existing.setAssignedTeam(updated.getAssignedTeam());
        existing.setTerritory(updated.getTerritory());

        existing.setPaymentTerms(updated.getPaymentTerms());
        existing.setRiskCategory(updated.getRiskCategory() != null ? updated.getRiskCategory() : (existing.getRiskCategory() != null ? existing.getRiskCategory() : "LOW"));
        existing.setPlaceOfSupply(updated.getPlaceOfSupply() != null ? updated.getPlaceOfSupply() : (existing.getPlaceOfSupply() != null ? existing.getPlaceOfSupply() : "INTRA_STATE"));
        existing.setCreditLimit(updated.getCreditLimit() != null ? updated.getCreditLimit() : BigDecimal.ZERO);
        existing.setCreditDays(updated.getCreditDays() != null ? updated.getCreditDays() : (existing.getCreditDays() != null ? existing.getCreditDays() : 30));
        existing.setManualHold(updated.getManualHold() != null ? updated.getManualHold() : existing.getManualHold());
        existing.setManualHoldReason(updated.getManualHoldReason());
        if (updated.getCreditHoldStatus() != null && !updated.getCreditHoldStatus().isBlank()) {
            existing.setCreditHoldStatus(updated.getCreditHoldStatus());
        } else if (Boolean.TRUE.equals(existing.getManualHold())) {
            existing.setCreditHoldStatus("HOLD");
        } else {
            existing.setCreditHoldStatus("AVAILABLE");
        }
        existing.setCurrency(updated.getCurrency() != null ? updated.getCurrency() : "INR");
        existing.setTaxCategory(updated.getTaxCategory());
        existing.setPriceList(updated.getPriceList());
        existing.setPriceListId(updated.getPriceListId());

        // Part-2 Enterprise Master fields
        existing.setSearchTerm(updated.getSearchTerm());
        existing.setLanguage(updated.getLanguage() != null ? updated.getLanguage() : "English");
        existing.setHeadOfficeId(updated.getHeadOfficeId());
        existing.setHeadOfficeName(updated.getHeadOfficeName());
        existing.setIsBranchAccount(updated.getIsBranchAccount());
        existing.setReconciliationAccount(updated.getReconciliationAccount() != null ? updated.getReconciliationAccount() : "1200-AR-CONTROL");
        existing.setToleranceGroup(updated.getToleranceGroup() != null ? updated.getToleranceGroup() : "STANDARD");
        existing.setExchangeRateDiffKey(updated.getExchangeRateDiffKey() != null ? updated.getExchangeRateDiffKey() : "DEFAULT");
        existing.setInflationKey(updated.getInflationKey());
        existing.setExternalSystemAccount(updated.getExternalSystemAccount());
        existing.setJointVentureCode(updated.getJointVentureCode());

        existing.setTags(updated.getTags());
        existing.setNotes(updated.getNotes());
        existing.setAutoSendInvoice(updated.getAutoSendInvoice() != null ? updated.getAutoSendInvoice() : false);
        if (updated.getPhotoUrl() != null) {
            existing.setPhotoUrl(updated.getPhotoUrl());
        }

        existing.setUpdatedBy(getUserId());

        return customerRepository.save(existing);
    }

    @Override
    @Transactional
    public Customer updateCreditLimit(Long id, BigDecimal newLimit, String riskCategory) {
        Customer c = customerRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Customer not found with id: " + id));
        if (newLimit != null) c.setCreditLimit(newLimit);
        if (riskCategory != null && !riskCategory.isBlank()) c.setRiskCategory(riskCategory);
        c.setUpdatedBy(getUserId());
        return customerRepository.save(c);
    }

    @Override
    @Transactional
    public Customer toggleCreditHold(Long id, boolean hold, String reason) {
        Customer c = customerRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Customer not found with id: " + id));
        c.setManualHold(hold);
        c.setCreditHoldStatus(hold ? "HOLD" : "AVAILABLE");
        c.setManualHoldReason(hold ? reason : null);
        if (hold) {
            c.setHoldPlacedBy(String.valueOf(getUserId()));
            c.setHoldPlacedAt(java.time.LocalDateTime.now());
        } else {
            c.setReleasedBy(String.valueOf(getUserId()));
            c.setReleasedAt(java.time.LocalDateTime.now());
            c.setReleaseReason(reason);
        }
        c.setUpdatedBy(getUserId());
        return customerRepository.save(c);
    }

    @Override
    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Customer not found with id: " + id));
    }

    @Override
    public Page<Customer> getAllCustomers(String search, String status, String type, String source, String owner, Pageable pageable) {
        return customerRepository.findFilteredCustomers(getAccountId(), search, status, type, source, owner, pageable);
    }

    @Override
    public List<Customer> getAllCustomersList() {
        Long accountId = getAccountId();
        return accountId == null ? customerRepository.findAll() : customerRepository.findByAccountId(accountId);
    }

    @Override
    @Transactional
    public void deleteCustomer(Long id) {
        Customer existing = customerRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Customer not found with id: " + id));
        customerRepository.delete(existing);
    }

    @Override
    @Transactional
    public Customer updateStatus(Long id, String status) {
        Customer existing = customerRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Customer not found with id: " + id));
        existing.setCustomerStatus(status);
        existing.setUpdatedBy(getUserId());
        return customerRepository.save(existing);
    }

    @Override
    @Transactional
    public Customer createCustomerFromLead(Leads lead, Map<String, Object> extraParams) {
        if (lead == null) {
            return null;
        }

        // Check if customer already linked to this lead
        Long leadId = lead.getId() != null ? lead.getId().longValue() : null;
        if (leadId != null) {
            Optional<Customer> existingByLead = customerRepository.findByLeadId(leadId);
            if (existingByLead.isPresent()) {
                return existingByLead.get();
            }
        }

        String email = lead.getEmail();
        if (email != null && !email.trim().isEmpty()) {
            Optional<Customer> existingByEmail = customerRepository.findByEmail(email.trim());
            if (existingByEmail.isPresent()) {
                Customer cust = existingByEmail.get();
                if (cust.getLeadId() == null && leadId != null) {
                    cust.setLeadId(leadId);
                    customerRepository.save(cust);
                }
                return cust;
            }
        }

        Customer customer = new Customer();
        customer.setCustomerId(generateNextCustomerCode());
        customer.setCustomerCode(customer.getCustomerId());

        String name = ((lead.getFirst_name() != null ? lead.getFirst_name() : "") + " " +
                (lead.getLast_name() != null ? lead.getLast_name() : "")).trim();
        if (name.isEmpty()) {
            name = lead.getLeadName() != null && !lead.getLeadName().trim().isEmpty() ? lead.getLeadName() :
                    (lead.getCompany() != null ? lead.getCompany() : "Customer from Lead #" + lead.getId());
        }
        customer.setCustomerName(name);
        customer.setCompanyName(lead.getCompany() != null ? lead.getCompany() : name);
        customer.setCustomerType(lead.getCompany() != null && !lead.getCompany().trim().isEmpty() ? "Business" : "Individual");
        customer.setCustomerStatus("Active");
        customer.setCustomerSource("Lead Conversion");
        customer.setLeadId(leadId);

        customer.setContactPerson(name);
        customer.setEmail(lead.getEmail());
        customer.setPhone(lead.getPhone() != null ? lead.getPhone() : lead.getMobile());
        customer.setAlternatePhone(lead.getMobile());
        customer.setWebsite(lead.getWebsite());

        customer.setBillingAddress(lead.getStreet() != null ? lead.getStreet() : lead.getAddress());
        customer.setBillingCity(lead.getAddress());
        customer.setBillingState(lead.getState());
        customer.setBillingCountry(lead.getCountry());
        customer.setBillingZip(lead.getZip_code());

        customer.setSameAsBilling(true);
        customer.setShippingAddress(customer.getBillingAddress());
        customer.setShippingCity(customer.getBillingCity());
        customer.setShippingState(customer.getBillingState());
        customer.setShippingCountry(customer.getBillingCountry());
        customer.setShippingZip(customer.getBillingZip());

        customer.setIndustry(lead.getIndustry());
        customer.setAccountOwner(lead.getLead_owner());
        customer.setTerritory(lead.getCountry() != null ? lead.getCountry() : "");
        customer.setCurrency(lead.getCurrency() != null && !lead.getCurrency().isEmpty() ? lead.getCurrency() : "INR");
        customer.setNotes(lead.getDescription_());

        if (extraParams != null) {
            if (extraParams.containsKey("gst_number") && extraParams.get("gst_number") != null) {
                customer.setGstNumber(String.valueOf(extraParams.get("gst_number")));
            }
            if (extraParams.containsKey("payment_terms") && extraParams.get("payment_terms") != null) {
                customer.setPaymentTerms(String.valueOf(extraParams.get("payment_terms")));
            }
        }

        Long userId = getUserId();
        customer.setCreatedBy(userId);
        customer.setUpdatedBy(userId);
        customer.setAccountId(getAccountId());

        return customerRepository.save(customer);
    }

    @Override
    public Map<String, Object> getCustomerStats() {
        Map<String, Object> stats = new HashMap<>();
        Long accountId = getAccountId();
        long total = (accountId == null) ? customerRepository.count() : (customerRepository.countByAccountId(accountId) != null ? customerRepository.countByAccountId(accountId) : 0L);
        Long active = customerRepository.countActiveCustomers(accountId);
        Long business = customerRepository.countBusinessCustomers(accountId);
        Long individual = customerRepository.countIndividualCustomers(accountId);
        Long converted = customerRepository.countConvertedCustomers(accountId);

        stats.put("totalCustomers", total);
        stats.put("activeCustomers", active != null ? active : 0);
        stats.put("businessCustomers", business != null ? business : 0);
        stats.put("individualCustomers", individual != null ? individual : 0);
        stats.put("convertedCustomers", converted != null ? converted : 0);
        return stats;
    }

    @Override
    public Map<String, Object> getCustomerRelatedSummary(Long customerId) {
        Map<String, Object> summary = new HashMap<>();
        summary.put("deals", getCustomerDeals(customerId));
        summary.put("salesOrders", getCustomerSalesOrders(customerId));
        summary.put("invoices", getCustomerInvoices(customerId));
        summary.put("payments", getCustomerPayments(customerId));
        summary.put("activities", getCustomerActivities(customerId));
        return summary;
    }

    @Override
    public List<Map<String, Object>> getCustomerDeals(Long customerId) {
        Customer c = customerRepository.findById(customerId).orElse(null);
        if (c == null || jdbcTemplate == null) return Collections.emptyList();

        try {
            String sql = "SELECT id, deal_name, amount, stage, pipline, closing_date, currency, created_at " +
                    "FROM rn_deals WHERE LOWER(company_name) = LOWER(?) OR LOWER(contact_name) = LOWER(?) OR LOWER(deal_name) LIKE LOWER(?) ORDER BY id DESC LIMIT 50";
            String searchPattern = "%" + c.getCustomerName() + "%";
            return jdbcTemplate.queryForList(sql,
                    c.getCompanyName() != null ? c.getCompanyName() : "",
                    c.getCustomerName() != null ? c.getCustomerName() : "",
                    searchPattern);
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    @Override
    public List<Map<String, Object>> getCustomerSalesOrders(Long customerId) {
        Customer c = customerRepository.findById(customerId).orElse(null);
        if (c == null || jdbcTemplate == null) return Collections.emptyList();

        try {
            String sql = "SELECT id, order_number, order_date, status, total_amount, currency, shipping_address " +
                    "FROM rn_sales_orders WHERE LOWER(customer_name) = LOWER(?) OR LOWER(company_name) = LOWER(?) OR customer_id = ? ORDER BY id DESC LIMIT 50";
            return jdbcTemplate.queryForList(sql,
                    c.getCustomerName() != null ? c.getCustomerName() : "",
                    c.getCompanyName() != null ? c.getCompanyName() : "",
                    String.valueOf(c.getId()));
        } catch (Exception e) {
            try {
                // Fallback attempt with rn_salesorder or sales_order
                String sql = "SELECT * FROM sales_order WHERE customer_name = ? OR customer_id = ? LIMIT 20";
                return jdbcTemplate.queryForList(sql, c.getCustomerName(), String.valueOf(c.getId()));
            } catch (Exception ex) {
                return Collections.emptyList();
            }
        }
    }

    @Override
    public List<Map<String, Object>> getCustomerInvoices(Long customerId) {
        Customer c = customerRepository.findById(customerId).orElse(null);
        if (c == null || jdbcTemplate == null) return Collections.emptyList();

        List<Map<String, Object>> results = new ArrayList<>();
        java.time.LocalDate today = java.time.LocalDate.now();

        // 1. Try modern Enterprise AR table: rn_ar_invoice_headers
        try {
            String sql = "SELECT id, invoice_number, invoice_date, due_date, status, total_amount, balance_remaining, currency " +
                    "FROM rn_ar_invoice_headers WHERE customer_id = ? OR LOWER(customer_name) = LOWER(?) ORDER BY id DESC LIMIT 50";
            List<Map<String, Object>> arInvoices = jdbcTemplate.queryForList(sql, c.getId(), c.getCustomerName() != null ? c.getCustomerName() : "");
            if (!arInvoices.isEmpty()) {
                for (Map<String, Object> inv : arInvoices) {
                    Map<String, Object> row = new HashMap<>(inv);
                    Object dueObj = inv.get("due_date");
                    Object balObj = inv.get("balance_remaining");
                    double bal = 0.0;
                    if (balObj instanceof Number) bal = ((Number) balObj).doubleValue();
                    else if (balObj != null) {
                        try { bal = Double.parseDouble(String.valueOf(balObj)); } catch (Exception ignored) {}
                    }
                    String st = String.valueOf(inv.get("status") != null ? inv.get("status") : "OPEN");
                    if (dueObj != null && bal > 0.001 && !"PAID".equalsIgnoreCase(st) && !"CANCELLED".equalsIgnoreCase(st)) {
                        java.time.LocalDate dueDate = null;
                        if (dueObj instanceof java.sql.Date) dueDate = ((java.sql.Date) dueObj).toLocalDate();
                        else if (dueObj instanceof java.time.LocalDate) dueDate = (java.time.LocalDate) dueObj;
                        else {
                            try { dueDate = java.time.LocalDate.parse(String.valueOf(dueObj)); } catch (Exception ignored) {}
                        }
                        if (dueDate != null && dueDate.isBefore(today)) {
                            row.put("status", "OVERDUE");
                            row.put("isOverdue", true);
                        }
                    }
                    results.add(row);
                }
                return results;
            }
        } catch (Exception ignored) {}

        // 2. Try rn_invoices
        try {
            String sql = "SELECT id, invoice_number, invoice_date, due_date, status, total_amount, balance_due " +
                    "FROM rn_invoices WHERE LOWER(customer_name) = LOWER(?) OR customer_id = ? ORDER BY id DESC LIMIT 50";
            List<Map<String, Object>> invoices = jdbcTemplate.queryForList(sql, c.getCustomerName() != null ? c.getCustomerName() : "", String.valueOf(c.getId()));
            if (!invoices.isEmpty()) {
                for (Map<String, Object> inv : invoices) {
                    Map<String, Object> row = new HashMap<>(inv);
                    Object dueObj = inv.get("due_date");
                    Object balObj = inv.get("balance_due");
                    double bal = 0.0;
                    if (balObj instanceof Number) bal = ((Number) balObj).doubleValue();
                    else if (balObj != null) {
                        try { bal = Double.parseDouble(String.valueOf(balObj)); } catch (Exception ignored) {}
                    }
                    String st = String.valueOf(inv.get("status") != null ? inv.get("status") : "OPEN");
                    if (dueObj != null && bal > 0.001 && !"PAID".equalsIgnoreCase(st) && !"CANCELLED".equalsIgnoreCase(st)) {
                        java.time.LocalDate dueDate = null;
                        if (dueObj instanceof java.sql.Date) dueDate = ((java.sql.Date) dueObj).toLocalDate();
                        else if (dueObj instanceof java.time.LocalDate) dueDate = (java.time.LocalDate) dueObj;
                        else {
                            try { dueDate = java.time.LocalDate.parse(String.valueOf(dueObj)); } catch (Exception ignored) {}
                        }
                        if (dueDate != null && dueDate.isBefore(today)) {
                            row.put("status", "OVERDUE");
                            row.put("isOverdue", true);
                        }
                    }
                    results.add(row);
                }
                return results;
            }
        } catch (Exception ignored) {}

        // 3. Fallback to rn_receivable_invoice
        try {
            String sql = "SELECT id, invoice_number, invoice_date, status, amount as total_amount FROM rn_receivable_invoice WHERE customer_name = ? LIMIT 20";
            return jdbcTemplate.queryForList(sql, c.getCustomerName());
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }

    @Override
    public List<Map<String, Object>> getCustomerPayments(Long customerId) {
        Customer c = customerRepository.findById(customerId).orElse(null);
        if (c == null || jdbcTemplate == null) return Collections.emptyList();

        try {
            String sql = "SELECT id, payment_number, payment_date, amount, payment_mode, status, reference_number " +
                    "FROM rn_payments WHERE customer_id = ? OR LOWER(customer_name) = LOWER(?) ORDER BY id DESC LIMIT 50";
            return jdbcTemplate.queryForList(sql, String.valueOf(c.getId()), c.getCustomerName() != null ? c.getCustomerName() : "");
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    @Override
    public List<Map<String, Object>> getCustomerActivities(Long customerId) {
        Customer c = customerRepository.findById(customerId).orElse(null);
        if (c == null || jdbcTemplate == null) return Collections.emptyList();

        List<Map<String, Object>> activities = new ArrayList<>();
        String name = c.getCustomerName() != null ? c.getCustomerName() : "";
        String phone = c.getPhone() != null ? c.getPhone() : "";

        // Query Calls
        try {
            String callSql = "SELECT id, 'Call' as activity_type, contact_name, phone, call_type, status, call_date, notes FROM rn_calls " +
                    "WHERE LOWER(contact_name) = LOWER(?) OR phone = ? ORDER BY id DESC LIMIT 20";
            activities.addAll(jdbcTemplate.queryForList(callSql, name, phone));
        } catch (Exception ignored) {}

        // Query Meetings
        try {
            String meetSql = "SELECT id, 'Meeting' as activity_type, title, contact, location, meeting_type, status, meeting_date, notes FROM rn_meetings " +
                    "WHERE LOWER(contact) = LOWER(?) OR LOWER(title) LIKE LOWER(?) ORDER BY id DESC LIMIT 20";
            activities.addAll(jdbcTemplate.queryForList(meetSql, name, "%" + name + "%"));
        } catch (Exception ignored) {}

        // Query Tasks
        try {
            String taskSql = "SELECT id, 'Task' as activity_type, subject as title, contact, priority, status, due_date, description as notes FROM rn_tasks " +
                    "WHERE LOWER(contact) = LOWER(?) OR LOWER(company) = LOWER(?) ORDER BY id DESC LIMIT 20";
            activities.addAll(jdbcTemplate.queryForList(taskSql, name, c.getCompanyName() != null ? c.getCompanyName() : ""));
        } catch (Exception ignored) {}

        return activities;
    }
}
