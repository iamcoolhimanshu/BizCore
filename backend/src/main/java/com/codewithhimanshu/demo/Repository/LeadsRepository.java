package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.demo.Entity.Leads;

@Repository
public interface LeadsRepository extends JpaRepository<Leads, Integer> {

	List<Leads> findByAccountId(Long accountId);

	Optional<Leads> findByEmailIgnoreCaseAndAccountId(String email, Long accountId);

	boolean existsByLeadNameIgnoreCaseAndCompanyIgnoreCaseAndAccountId(String leadName, String company, Long accountId);

	List<Leads> findByGeoTerritoryIdAndAccountId(Long geoTerritoryId, Long accountId);

	List<Leads> findByGeoCountryIdAndAccountId(Long geoCountryId, Long accountId);
}