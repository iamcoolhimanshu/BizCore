package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.SubscriptionPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SubscriptionPlanRepository extends JpaRepository<SubscriptionPlan, Integer> {
	List<SubscriptionPlan> findByAccountId(Long accountId);

	List<SubscriptionPlan> findByStatus(String status);
}