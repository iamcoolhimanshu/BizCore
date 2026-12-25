package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.InventoryMovementLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InventoryMovementLogRepository extends JpaRepository<InventoryMovementLog, Long> {
	List<InventoryMovementLog> findByAccountIdOrderByCreatedAtDesc(Long accountId);

	List<InventoryMovementLog> findByInventoryIdOrderByCreatedAtDesc(Long inventoryId);

	List<InventoryMovementLog> findByProductIdOrderByCreatedAtDesc(Long productId);

	List<InventoryMovementLog> findByToWarehouseIdOrFromWarehouseId(Integer toId, Integer fromId);
}