package com.codewithhimanshu.geography.repository;

import com.codewithhimanshu.geography.entity.DistrictMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DistrictMasterRepository extends JpaRepository<DistrictMaster, Long> {

    /** Districts belonging to a given State (Region removed from hierarchy). */
    List<DistrictMaster> findByStateId(Long stateId);

    List<DistrictMaster> findByStateIdAndIsActiveTrue(Long stateId);

    List<DistrictMaster> findByOrgId(Long orgId);

    List<DistrictMaster> findByIsActiveTrue();

    boolean existsByDistrictNameIgnoreCaseAndStateId(String districtName, Long stateId);
}
