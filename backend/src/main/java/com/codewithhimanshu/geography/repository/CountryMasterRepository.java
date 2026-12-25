package com.codewithhimanshu.geography.repository;

import com.codewithhimanshu.geography.entity.CountryMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CountryMasterRepository extends JpaRepository<CountryMaster, Long> {
	List<CountryMaster> findByOrgId(Long orgId);

	List<CountryMaster> findByIsActiveTrue();

	List<CountryMaster> findByOrgIdAndIsActiveTrue(Long orgId);

	boolean existsByCountryNameIgnoreCase(String countryName);

	boolean existsByCountryNameIgnoreCaseAndOrgId(String countryName, Long orgId);
}