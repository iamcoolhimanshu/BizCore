package com.codewithhimanshu.geography.repository;

import com.codewithhimanshu.geography.entity.StateMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StateMasterRepository extends JpaRepository<StateMaster, Long> {
    List<StateMaster> findByCountryId(Long countryId);
    List<StateMaster> findByCountryIdAndIsActiveTrue(Long countryId);
    List<StateMaster> findByOrgId(Long orgId);
    List<StateMaster> findByIsActiveTrue();
}
