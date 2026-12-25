package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ProductPricing;

@Repository
public interface ProductPricingRepository extends JpaRepository<ProductPricing, Integer> {
    List<ProductPricing> findByAccountId(Long accountId);
    List<ProductPricing> findByProductId(Integer productId);
    List<ProductPricing> findByAccountIdAndProductId(Long accountId, Integer productId);
    List<ProductPricing> findByAccountIdAndPriceType(Long accountId, String priceType);
    List<ProductPricing> findByAccountIdAndStatus(Long accountId, String status);
    List<ProductPricing> findByAccountIdAndCurrency(Long accountId, String currency);
}
