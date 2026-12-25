package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.BusinessSegment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BusinessSegmentRepository extends JpaRepository<BusinessSegment, Integer> {
    List<BusinessSegment> findByAccountId(Long accountId);
    List<BusinessSegment> findByAccountIdAndStatus(Long accountId, String status);
}
