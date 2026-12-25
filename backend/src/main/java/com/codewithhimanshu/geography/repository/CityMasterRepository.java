package com.codewithhimanshu.geography.repository;

import com.codewithhimanshu.geography.entity.CityMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CityMasterRepository extends JpaRepository<CityMaster, Long> {
    List<CityMaster> findByDistrictId(Long districtId);
    List<CityMaster> findByDistrictIdAndIsActiveTrue(Long districtId);
    List<CityMaster> findByPostalCode(String postalCode);
    List<CityMaster> findByOrgId(Long orgId);
    List<CityMaster> findByIsActiveTrue();
}
