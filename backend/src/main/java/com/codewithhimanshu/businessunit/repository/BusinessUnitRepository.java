package com.codewithhimanshu.businessunit.repository;

import com.codewithhimanshu.businessunit.entity.BusinessUnit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BusinessUnitRepository extends JpaRepository<BusinessUnit, Integer> {
    List<BusinessUnit> findByAccountId(Long accountId);
    List<BusinessUnit> findByAccountIdAndStatus(Long accountId, String status);
    List<BusinessUnit> findByAccountIdAndDivision(Long accountId, String division);
    List<BusinessUnit> findByAccountIdAndRegion(Long accountId, String region);
    List<BusinessUnit> findByAccountIdAndParentBu(Long accountId, String parentBu);
}
