package com.codewithhimanshu.deals.repository;

import com.codewithhimanshu.deals.entity.DealStageHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DealStageHistoryRepository extends JpaRepository<DealStageHistory, Long> {
    List<DealStageHistory> findByDealIdOrderByEnteredAtDesc(Integer dealId);
    Optional<DealStageHistory> findTopByDealIdOrderByEnteredAtDesc(Integer dealId);
}
