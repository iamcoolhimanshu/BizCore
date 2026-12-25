package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.InvSubinventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvSubinventoryRepository extends JpaRepository<InvSubinventory, Integer> {

	List<InvSubinventory> findByAccountId(Long accountId);

	List<InvSubinventory> findByOrgIdAndAccountId(String orgId, Long accountId);

	List<InvSubinventory> findByWarehouseIdAndAccountId(Integer warehouseId, Long accountId);

	List<InvSubinventory> findByLocatorControlledAndOrgIdAndAccountId(Boolean locatorControlled, String orgId,
			Long accountId);

	Optional<InvSubinventory> findBySubinventoryCodeAndOrgIdAndAccountId(String subinventoryCode, String orgId,
			Long accountId);

	Optional<InvSubinventory> findBySubinventoryCode(String subinventoryCode);

	Optional<InvSubinventory> findBySubinventoryName(String subinventoryName);

	List<InvSubinventory> findByStatusAndAccountId(String status, Long accountId);
}