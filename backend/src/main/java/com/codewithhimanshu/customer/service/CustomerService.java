package com.codewithhimanshu.customer.service;

import com.codewithhimanshu.customer.entity.Customer;
import com.codewithhimanshu.demo.Entity.Leads;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface CustomerService {

    Customer createCustomer(Customer customer);

    Customer updateCustomer(Long id, Customer customer);

    Customer getCustomerById(Long id);

    Page<Customer> getAllCustomers(String search, String status, String type, String source, String owner, Pageable pageable);

    List<Customer> getAllCustomersList();

    void deleteCustomer(Long id);

    Customer updateStatus(Long id, String status);

    Customer createCustomerFromLead(Leads lead, Map<String, Object> extraParams);

    Map<String, Object> getCustomerStats();

    Map<String, Object> getCustomerRelatedSummary(Long customerId);

    List<Map<String, Object>> getCustomerDeals(Long customerId);

    List<Map<String, Object>> getCustomerSalesOrders(Long customerId);

    List<Map<String, Object>> getCustomerInvoices(Long customerId);

    List<Map<String, Object>> getCustomerPayments(Long customerId);

    List<Map<String, Object>> getCustomerActivities(Long customerId);

    Customer updateCreditLimit(Long id, java.math.BigDecimal newLimit, String riskCategory);

    Customer toggleCreditHold(Long id, boolean hold, String reason);
}
