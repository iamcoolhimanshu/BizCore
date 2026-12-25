package com.codewithhimanshu.deals.repository;

import com.codewithhimanshu.deals.entity.DealSalesOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DealSalesOrderRepository extends JpaRepository<DealSalesOrder, Long> {
    List<DealSalesOrder> findByDealIdOrderByCreatedAtDesc(Integer dealId);
    List<DealSalesOrder> findByWorkOrderRef(String workOrderRef);
    List<DealSalesOrder> findBySubject(String subject);
    List<DealSalesOrder> findAllByOrderByCreatedAtDesc();

    java.util.Optional<DealSalesOrder> findByExternalOrderId(String externalOrderId);
    java.util.Optional<DealSalesOrder> findByExternalOrderRef(String externalOrderRef);
    List<DealSalesOrder> findByOrderSource(String orderSource);
    List<DealSalesOrder> findBySellerId(Long sellerId);

    List<DealSalesOrder> findByAccountIdOrderByCreatedAtDesc(Long accountId);
    List<DealSalesOrder> findByAccountIdAndDealIdOrderByCreatedAtDesc(Long accountId, Integer dealId);

    @Query("SELECT so FROM DealSalesOrder so WHERE so.accountId = :accountId OR so.orderSource = 'eCommerce' OR (so.accountId IS NULL AND (so.dealId IN (SELECT d.id FROM Deals d WHERE d.accountId = :accountId) OR so.orderSource = 'eCommerce')) ORDER BY so.createdAt DESC")
    List<DealSalesOrder> findAllForAccount(@Param("accountId") Long accountId);
}
