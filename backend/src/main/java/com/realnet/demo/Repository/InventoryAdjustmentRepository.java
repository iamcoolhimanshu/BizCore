package com.realnet.demo.Repository;

import com.realnet.demo.Entity.InventoryAdjustment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InventoryAdjustmentRepository extends JpaRepository<InventoryAdjustment, Long> {
	List<InventoryAdjustment> findByAccountIdOrderByCreatedAtDesc(Long accountId);
}
