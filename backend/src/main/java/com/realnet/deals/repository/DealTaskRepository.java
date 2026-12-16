package com.realnet.deals.repository;

import com.realnet.deals.entity.DealTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DealTaskRepository extends JpaRepository<DealTask, Long> {
    List<DealTask> findByDealIdOrderByCreatedAtDesc(Integer dealId);
}
