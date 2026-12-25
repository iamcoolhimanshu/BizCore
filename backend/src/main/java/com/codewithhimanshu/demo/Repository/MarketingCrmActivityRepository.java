package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.MarketingCrmActivity;

@Repository
public interface MarketingCrmActivityRepository extends JpaRepository<MarketingCrmActivity, Integer> {

	List<MarketingCrmActivity> findByAccountId(Long accountId);

	// status is a single word — derived query works fine
	List<MarketingCrmActivity> findByAccountIdAndStatus(Long accountId, String status);

	// activity_type is snake_case in entity → must use @Query
	@Query("SELECT m FROM MarketingCrmActivity m WHERE m.accountId = :accountId AND m.activity_type = :activityType")
	List<MarketingCrmActivity> findByAccountIdAndActivityType(@Param("accountId") Long accountId,
			@Param("activityType") String activityType);

	// campaign_id is snake_case in entity → must use @Query
	@Query("SELECT m FROM MarketingCrmActivity m WHERE m.accountId = :accountId AND m.campaign_id = :campaignId")
	List<MarketingCrmActivity> findByAccountIdAndCampaignId(@Param("accountId") Long accountId,
			@Param("campaignId") String campaignId);

	@Query("SELECT m FROM MarketingCrmActivity m WHERE m.accountId = :accountId "
			+ "AND (LOWER(m.activity_ref) LIKE LOWER(CONCAT('%',:q,'%')) "
			+ "OR LOWER(m.campaign_name) LIKE LOWER(CONCAT('%',:q,'%')) "
			+ "OR LOWER(m.segment_name) LIKE LOWER(CONCAT('%',:q,'%')) "
			+ "OR LOWER(m.trigger_event) LIKE LOWER(CONCAT('%',:q,'%')))")
	List<MarketingCrmActivity> searchByAccountId(@Param("accountId") Long accountId, @Param("q") String q);

	@Query("SELECT COALESCE(SUM(m.revenue_attributed),0) FROM MarketingCrmActivity m "
			+ "WHERE m.accountId = :accountId AND m.status = 'Completed'")
	Double sumRevenueByAccountId(@Param("accountId") Long accountId);

	@Query("SELECT COALESCE(SUM(m.target_count),0) FROM MarketingCrmActivity m WHERE m.accountId = :accountId")
	Long sumReachByAccountId(@Param("accountId") Long accountId);
}