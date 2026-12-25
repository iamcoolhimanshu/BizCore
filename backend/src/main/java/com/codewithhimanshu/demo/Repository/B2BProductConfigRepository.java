package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.B2BProductConfig;

@Repository
public interface B2BProductConfigRepository extends JpaRepository<B2BProductConfig, Integer> {
    List<B2BProductConfig> findByAccountId(Long accountId);
    Optional<B2BProductConfig> findByProductId(Integer productId);
    List<B2BProductConfig> findByAccountIdAndBusinessSegment(Long accountId, String businessSegment);
    List<B2BProductConfig> findByAccountIdAndDeploymentType(Long accountId, String deploymentType);
    List<B2BProductConfig> findByAccountIdAndStatus(Long accountId, String status);
}
