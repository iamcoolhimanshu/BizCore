package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.BrandMaster;

@Repository
public interface BrandMasterRepository extends JpaRepository<BrandMaster, Integer> {
    List<BrandMaster> findByAccountId(Long accountId);
    List<BrandMaster> findByAccountIdAndStatus(Long accountId, String status);
}
