package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ReplenishmentOrder;

@Repository
public interface ReplenishmentOrderRepository extends JpaRepository<ReplenishmentOrder, Integer> {
	List<ReplenishmentOrder> findByAccountId(Long accountId);

	List<ReplenishmentOrder> findByAccountIdAndApprovalStatus(Long accountId, String approvalStatus);

	List<ReplenishmentOrder> findByAccountIdAndOrgId(Long accountId, String orgId);
}