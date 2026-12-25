package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.LocatorMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LocatorMasterRepository extends JpaRepository<LocatorMaster, Integer> {

	List<LocatorMaster> findBySubinventoryIdAndAccountId(Integer subinventoryId, Long accountId);

	List<LocatorMaster> findBySubinventoryIdAndStatusAndAccountId(Integer subinventoryId, String status,
			Long accountId);

	List<LocatorMaster> findByOrgIdAndAccountId(String orgId, Long accountId);

	Optional<LocatorMaster> findBySubinventoryIdAndLocatorCodeAndAccountId(Integer subinventoryId, String locatorCode,
			Long accountId);

	List<LocatorMaster> findByAccountId(Long accountId);

	// ── Fallback methods (no accountId filter) ───────────────────────────────

	List<LocatorMaster> findBySubinventoryId(Integer subinventoryId);

	List<LocatorMaster> findBySubinventoryIdAndStatus(Integer subinventoryId, String status);

	@Query("SELECT lm FROM LocatorMaster lm " + "WHERE lm.accountId = :accountId "
			+ "AND lm.subinventoryId = :subinventoryId " + "AND lm.status = 'ACTIVE' " + "AND NOT EXISTS ("
			+ "  SELECT b FROM InvOnhandLocatorBalance b " + "  WHERE b.locatorId = lm.id AND b.qtyOnHand > 0" + ")")
	List<LocatorMaster> findEmptyLocators(@Param("subinventoryId") Integer subinventoryId,
			@Param("accountId") Long accountId);

	@Query("SELECT lm FROM LocatorMaster lm " + "WHERE lm.subinventoryId = :subinventoryId "
			+ "AND lm.status = 'ACTIVE' " + "AND NOT EXISTS (" + "  SELECT b FROM InvOnhandLocatorBalance b "
			+ "  WHERE b.locatorId = lm.id AND b.qtyOnHand > 0" + ")")
	List<LocatorMaster> findEmptyLocatorsNoAccount(@Param("subinventoryId") Integer subinventoryId);
}