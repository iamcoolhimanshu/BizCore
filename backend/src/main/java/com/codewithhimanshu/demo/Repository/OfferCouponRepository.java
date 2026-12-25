package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.OfferCoupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OfferCouponRepository extends JpaRepository<OfferCoupon, Integer> {

	List<OfferCoupon> findByAccountId(Long accountId);

	@Query("SELECT o FROM OfferCoupon o WHERE o.coupon_code = :couponCode AND o.accountId = :accountId")
	Optional<OfferCoupon> findByCoupon_codeAndAccountId(@Param("couponCode") String couponCode,
			@Param("accountId") Long accountId);

	@Query("SELECT o FROM OfferCoupon o WHERE o.coupon_code = :couponCode")
	Optional<OfferCoupon> findByCoupon_code(@Param("couponCode") String couponCode);

	List<OfferCoupon> findByAccountIdAndStatus(Long accountId, String status);

	@Query("SELECT COUNT(o) > 0 FROM OfferCoupon o WHERE UPPER(o.coupon_code) = UPPER(:couponCode) AND o.id <> :excludeId")
	boolean existsByCodeExcludingId(@Param("couponCode") String couponCode, @Param("excludeId") Integer excludeId);

	@Query("SELECT COUNT(o) > 0 FROM OfferCoupon o WHERE UPPER(o.coupon_code) = UPPER(:couponCode)")
	boolean existsByCode(@Param("couponCode") String couponCode);

	@Modifying
	@Query(value = "UPDATE offer_coupon " + "SET redeemed_count = redeemed_count + 1, " + "    status = CASE "
			+ "                 WHEN (max_uses IS NOT NULL AND max_uses <> '' "
			+ "                       AND CAST(NULLIF(TRIM(max_uses), '') AS INTEGER) - redeemed_count - 1 <= 0) "
			+ "                 THEN 'Expired' " + "                 ELSE status " + "             END "
			+ "WHERE id = :id " + "  AND status = 'Active' "
			+ "  AND (max_uses IS NULL OR max_uses = '' OR CAST(NULLIF(TRIM(max_uses), '') AS INTEGER) > redeemed_count)", nativeQuery = true)
	int atomicRedeem(@Param("id") Integer id);
}