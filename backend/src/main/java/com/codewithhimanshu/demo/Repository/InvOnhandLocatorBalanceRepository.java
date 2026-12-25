package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.InvOnhandLocatorBalance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvOnhandLocatorBalanceRepository extends JpaRepository<InvOnhandLocatorBalance, Long> {

	Optional<InvOnhandLocatorBalance> findByOrgIdAndSubinventoryIdAndLocatorIdAndItemIdAndBatchIdAndAccountId(
			String orgId, Integer subinventoryId, Integer locatorId, Long itemId, String batchId, Long accountId);

	List<InvOnhandLocatorBalance> findByLocatorIdAndAccountId(Integer locatorId, Long accountId);

	List<InvOnhandLocatorBalance> findByLocatorId(Integer locatorId);

	List<InvOnhandLocatorBalance> findBySubinventoryIdAndAccountId(Integer subinventoryId, Long accountId);

	List<InvOnhandLocatorBalance> findByOrgIdAndAccountId(String orgId, Long accountId);

	List<InvOnhandLocatorBalance> findByItemIdAndAccountId(Long itemId, Long accountId);

	List<InvOnhandLocatorBalance> findByAccountId(Long accountId);

	List<InvOnhandLocatorBalance> findBySubinventoryIdAndLocatorIdAndItemId(Integer subinventoryId, Integer locatorId,
			Long itemId);

	@Query("SELECT SUM(b.qtyOnHand) FROM InvOnhandLocatorBalance b "
			+ "WHERE b.itemId = :itemId AND b.orgId = :orgId AND b.accountId = :accountId")
	Double getTotalOnhandByItemAndOrg(@Param("itemId") Long itemId, @Param("orgId") String orgId,
			@Param("accountId") Long accountId);

	@Query("SELECT b FROM InvOnhandLocatorBalance b "
			+ "WHERE b.subinventoryId = :subinventoryId AND b.qtyOnHand > 0 AND b.accountId = :accountId")
	List<InvOnhandLocatorBalance> findOccupiedLocators(@Param("subinventoryId") Integer subinventoryId,
			@Param("accountId") Long accountId);

	@Query("SELECT b FROM InvOnhandLocatorBalance b "
			+ "WHERE b.subinventoryId = :subinventoryId AND b.qtyOnHand <= 0 AND b.accountId = :accountId")
	List<InvOnhandLocatorBalance> findEmptyBalances(@Param("subinventoryId") Integer subinventoryId,
			@Param("accountId") Long accountId);
}
