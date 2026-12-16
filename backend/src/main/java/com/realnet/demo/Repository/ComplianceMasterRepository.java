package com.realnet.demo.Repository;

import com.realnet.demo.Entity.ComplianceMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ComplianceMasterRepository extends JpaRepository<ComplianceMaster, Integer> {
    List<ComplianceMaster> findByAccountId(Long accountId);
    List<ComplianceMaster> findByAccountIdAndStatus(Long accountId, String status);
}
