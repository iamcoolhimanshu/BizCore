package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.VariantTypeMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface VariantTypeMasterRepository extends JpaRepository<VariantTypeMaster, Integer> {
    List<VariantTypeMaster> findByAccountId(Long accountId);
    List<VariantTypeMaster> findByAccountIdAndStatus(Long accountId, String status);
}
