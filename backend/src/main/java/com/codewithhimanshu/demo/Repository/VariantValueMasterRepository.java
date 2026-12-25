package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.VariantValueMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface VariantValueMasterRepository extends JpaRepository<VariantValueMaster, Integer> {
    List<VariantValueMaster> findByAccountId(Long accountId);
    List<VariantValueMaster> findByAccountIdAndStatus(Long accountId, String status);
    List<VariantValueMaster> findByAccountIdAndVariantTypeId(Long accountId, Integer variantTypeId);
}
