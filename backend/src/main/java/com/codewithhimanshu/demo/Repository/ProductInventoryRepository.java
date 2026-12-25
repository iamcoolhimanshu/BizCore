package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ProductInventory;

@Repository
public interface ProductInventoryRepository extends JpaRepository<ProductInventory, Integer> {
    List<ProductInventory> findByAccountId(Long accountId);
    List<ProductInventory> findByVariantId(Integer variantId);
    List<ProductInventory> findByWarehouseId(Integer warehouseId);
    List<ProductInventory> findByAccountIdAndWarehouseId(Long accountId, Integer warehouseId);
    Optional<ProductInventory> findByVariantIdAndWarehouseId(Integer variantId, Integer warehouseId);
}
