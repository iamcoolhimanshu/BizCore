package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.CustomerSubscription;

@Repository
public interface CustomerSubscriptionRepository extends JpaRepository<CustomerSubscription, Integer> {
    List<CustomerSubscription> findByAccountId(Long accountId);
    List<CustomerSubscription> findByCustomerId(Integer customerId);
    List<CustomerSubscription> findByPlanId(Integer planId);
    List<CustomerSubscription> findByAccountIdAndStatus(Long accountId, String status);
    List<CustomerSubscription> findByAccountIdAndCustomerId(Long accountId, Integer customerId);
    List<CustomerSubscription> findByAccountIdAndRenewalType(Long accountId, String renewalType);
}
