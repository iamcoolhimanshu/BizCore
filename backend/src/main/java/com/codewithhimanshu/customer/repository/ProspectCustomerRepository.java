package com.codewithhimanshu.customer.repository;

import com.codewithhimanshu.customer.entity.ProspectCustomer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProspectCustomerRepository extends JpaRepository<ProspectCustomer, Long> {

	List<ProspectCustomer> findByCustomerStatus(String status);

	Optional<ProspectCustomer> findByCustomerId(String customerId);

	List<ProspectCustomer> findByOrgId(Long orgId);

	boolean existsByGstNumber(String gstNumber);
}