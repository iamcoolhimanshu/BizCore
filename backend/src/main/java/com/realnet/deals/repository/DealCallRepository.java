package com.realnet.deals.repository;

import com.realnet.deals.entity.DealCall;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DealCallRepository extends JpaRepository<DealCall, Long> {
    List<DealCall> findByDealIdOrderByCreatedAtDesc(Integer dealId);
}
