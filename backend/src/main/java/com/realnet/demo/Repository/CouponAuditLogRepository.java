package com.realnet.demo.Repository;

import com.realnet.demo.Entity.CouponAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CouponAuditLogRepository extends JpaRepository<CouponAuditLog, Long> {

	List<CouponAuditLog> findByCouponIdOrderByCreatedAtDesc(Integer couponId);

	List<CouponAuditLog> findByAccountIdOrderByCreatedAtDesc(Long accountId);
}
