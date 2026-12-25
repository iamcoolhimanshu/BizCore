package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.RackMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RackMasterRepository extends JpaRepository<RackMaster, Integer> {
	List<RackMaster> findByWarehouseId(Integer warehouseId);

	List<RackMaster> findByWarehouseIdAndStatus(Integer warehouseId, String status);

	List<RackMaster> findByAccountId(Long accountId);

	boolean existsByRackCodeAndWarehouseId(String rackCode, Integer warehouseId);
}