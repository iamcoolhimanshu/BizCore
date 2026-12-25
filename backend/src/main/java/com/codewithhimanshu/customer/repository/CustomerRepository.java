package com.codewithhimanshu.customer.repository;

import com.codewithhimanshu.customer.entity.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByCustomerId(String customerId);

    Optional<Customer> findByCustomerName(String customerName);

    Optional<Customer> findByCustomerNameIgnoreCase(String customerName);

    Optional<Customer> findFirstByCustomerNameIgnoreCaseOrderByIdDesc(String customerName);

    Optional<Customer> findByCustomerCode(String customerCode);

    Optional<Customer> findFirstByCustomerCodeOrderByIdDesc(String customerCode);

    Optional<Customer> findByEmail(String email);

    Optional<Customer> findByPhone(String phone);

    Optional<Customer> findByGstNumber(String gstNumber);

    Optional<Customer> findByLeadId(Long leadId);

    List<Customer> findByCustomerStatus(String customerStatus);

    List<Customer> findByCustomerType(String customerType);

    List<Customer> findByAccountId(Long accountId);

    @Query("SELECT c FROM Customer c WHERE " +
            "(:accountId IS NULL OR c.accountId = :accountId) AND " +
            "(:search IS NULL OR :search = '' OR " +
            "LOWER(c.customerName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "LOWER(c.companyName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "LOWER(c.customerId) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "LOWER(c.customerCode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "LOWER(c.phone) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
            "LOWER(c.contactPerson) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
            "(:status IS NULL OR :status = '' OR :status = 'ALL' OR c.customerStatus = :status) AND " +
            "(:type IS NULL OR :type = '' OR :type = 'ALL' OR c.customerType = :type) AND " +
            "(:source IS NULL OR :source = '' OR :source = 'ALL' OR c.customerSource = :source) AND " +
            "(:owner IS NULL OR :owner = '' OR :owner = 'ALL' OR c.accountOwner = :owner)")
    Page<Customer> findFilteredCustomers(
            @Param("accountId") Long accountId,
            @Param("search") String search,
            @Param("status") String status,
            @Param("type") String type,
            @Param("source") String source,
            @Param("owner") String owner,
            Pageable pageable);

    @Query("SELECT COUNT(c) FROM Customer c WHERE (:accountId IS NULL OR c.accountId = :accountId) AND c.customerStatus = 'Active'")
    Long countActiveCustomers(@Param("accountId") Long accountId);

    @Query("SELECT COUNT(c) FROM Customer c WHERE (:accountId IS NULL OR c.accountId = :accountId) AND c.customerType = 'Business'")
    Long countBusinessCustomers(@Param("accountId") Long accountId);

    @Query("SELECT COUNT(c) FROM Customer c WHERE (:accountId IS NULL OR c.accountId = :accountId) AND c.customerType = 'Individual'")
    Long countIndividualCustomers(@Param("accountId") Long accountId);

    @Query("SELECT COUNT(c) FROM Customer c WHERE (:accountId IS NULL OR c.accountId = :accountId) AND c.customerSource = 'Lead Conversion'")
    Long countConvertedCustomers(@Param("accountId") Long accountId);

    Long countByAccountId(Long accountId);

    @Query("SELECT c FROM Customer c WHERE c.email = :email AND (:id IS NULL OR c.id <> :id)")
    List<Customer> findDuplicateByEmail(@Param("email") String email, @Param("id") Long id);

    @Query("SELECT c FROM Customer c WHERE c.phone = :phone AND (:id IS NULL OR c.id <> :id)")
    List<Customer> findDuplicateByPhone(@Param("phone") String phone, @Param("id") Long id);

    @Query("SELECT c FROM Customer c WHERE c.gstNumber = :gst AND (:id IS NULL OR c.id <> :id)")
    List<Customer> findDuplicateByGst(@Param("gst") String gst, @Param("id") Long id);

    @Query(value = "SELECT COALESCE(MAX(id), 0) + 1 FROM rn_customers", nativeQuery = true)
    Long getNextSequenceVal();
}
