package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.CustomerMaster;

@Repository
public interface CustomerMasterRepository extends JpaRepository<CustomerMaster, Integer> {

	List<CustomerMaster> findByAccountId(Long accountId);

	Optional<CustomerMaster> findByEmail(String email);

	List<CustomerMaster> findByAccountIdAndStatus(Long accountId, String status);

	List<CustomerMaster> findByAccountIdAndCustomerType(Long accountId, String customerType);

	List<CustomerMaster> findByAccountIdAndCountry(Long accountId, String country);

	boolean existsByEmailIgnoreCaseAndAccountId(String email, Long accountId);

	boolean existsByCompanyNameIgnoreCaseAndContactNameIgnoreCaseAndAccountId(String companyName, String contactName,
			Long accountId);

	List<CustomerMaster> findByBillTerritoryIdAndAccountId(Long billTerritoryId, Long accountId);

	List<CustomerMaster> findByBillCountryIdAndAccountId(Long billCountryId, Long accountId);

	List<CustomerMaster> findByBillCityIdAndAccountId(Long billCityId, Long accountId);
}