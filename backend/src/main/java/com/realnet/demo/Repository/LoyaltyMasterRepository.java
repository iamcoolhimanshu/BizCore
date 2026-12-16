package com.realnet.demo.Repository;

import com.realnet.demo.Entity.LoyaltyMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LoyaltyMasterRepository extends JpaRepository<LoyaltyMaster, Integer> {
    List<LoyaltyMaster> findByAccountId(Long accountId);
    List<LoyaltyMaster> findByAccountIdAndStatus(Long accountId, String status);
    List<LoyaltyMaster> findByAccountIdAndBrandId(Long accountId, Integer brandId);
    List<LoyaltyMaster> findByAccountIdAndProductId(Long accountId, Integer productId);
}
