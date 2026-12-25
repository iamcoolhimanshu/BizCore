package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.LocatorCycleCount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LocatorCycleCountRepository extends JpaRepository<LocatorCycleCount, Long> {

	List<LocatorCycleCount> findBySubinventoryIdAndAccountId(Integer subinventoryId, Long accountId);

	List<LocatorCycleCount> findBySubinventoryId(Integer subinventoryId);

	List<LocatorCycleCount> findByLocatorIdAndAccountIdOrderByCountDateDesc(Integer locatorId, Long accountId);

	List<LocatorCycleCount> findByStatusAndAccountId(String status, Long accountId);

	List<LocatorCycleCount> findByStatus(String status);

	List<LocatorCycleCount> findByOrgIdAndAccountId(String orgId, Long accountId);

	List<LocatorCycleCount> findByOrgId(String orgId);

	List<LocatorCycleCount> findByAccountId(Long accountId);
}