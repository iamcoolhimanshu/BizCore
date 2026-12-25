package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.IndustryVertical;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface IndustryVerticalRepository extends JpaRepository<IndustryVertical, Integer> {
    List<IndustryVertical> findByAccountId(Long accountId);
    List<IndustryVertical> findByAccountIdAndStatus(Long accountId, String status);
    List<IndustryVertical> findByAccountIdAndBusinessSegmentId(Long accountId, Integer businessSegmentId);
}
