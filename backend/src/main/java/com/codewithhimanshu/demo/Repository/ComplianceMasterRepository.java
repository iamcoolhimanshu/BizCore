package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.ComplianceMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ComplianceMasterRepository extends JpaRepository<ComplianceMaster, Integer> {
    List<ComplianceMaster> findByAccountId(Long accountId);
    List<ComplianceMaster> findByAccountIdAndStatus(Long accountId, String status);
}
