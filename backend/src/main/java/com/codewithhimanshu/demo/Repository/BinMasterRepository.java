package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.BinMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BinMasterRepository extends JpaRepository<BinMaster, Integer> {
	List<BinMaster> findByRackId(Integer rackId);

	List<BinMaster> findByWarehouseId(Integer warehouseId);

	List<BinMaster> findByWarehouseIdAndOccupancyStatus(Integer warehouseId, String occupancyStatus);

	List<BinMaster> findByAccountId(Long accountId);

	boolean existsByBinCodeAndRackId(String binCode, Integer rackId);
}