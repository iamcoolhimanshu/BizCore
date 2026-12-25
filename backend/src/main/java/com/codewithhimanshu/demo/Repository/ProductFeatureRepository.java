package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ProductFeature;

@Repository
public interface ProductFeatureRepository extends JpaRepository<ProductFeature, Integer> {
    List<ProductFeature> findByAccountId(Long accountId);
    List<ProductFeature> findByProductId(Integer productId);
    List<ProductFeature> findByAccountIdAndProductId(Long accountId, Integer productId);
    List<ProductFeature> findByAccountIdAndStatus(Long accountId, String status);
    List<ProductFeature> findByAccountIdAndFeatureType(Long accountId, String featureType);
}
