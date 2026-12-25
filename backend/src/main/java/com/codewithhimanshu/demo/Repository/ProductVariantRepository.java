package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ProductVariant;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, Integer> {
    List<ProductVariant> findByAccountId(Long accountId);
    List<ProductVariant> findByProductId(Integer productId);
    List<ProductVariant> findByAccountIdAndProductId(Long accountId, Integer productId);
    List<ProductVariant> findByAccountIdAndStatus(Long accountId, String status);
    Optional<ProductVariant> findBySku(String sku);
    Optional<ProductVariant> findByBarcode(String barcode);
}
