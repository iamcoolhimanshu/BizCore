package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.LoyaltyRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LoyaltyRuleRepository extends JpaRepository<LoyaltyRule, Integer> {

	List<LoyaltyRule> findByAccountId(Long accountId);

	List<LoyaltyRule> findByAccountIdAndStatus(Long accountId, String status);

	@Query("SELECT r FROM LoyaltyRule r WHERE r.accountId = :accountId ORDER BY r.rule_priority ASC")
	List<LoyaltyRule> findByAccountIdOrderByRule_priorityAsc(@Param("accountId") Long accountId);
}