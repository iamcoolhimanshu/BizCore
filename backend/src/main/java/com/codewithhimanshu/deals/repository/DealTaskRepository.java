package com.codewithhimanshu.deals.repository;

import com.codewithhimanshu.deals.entity.DealTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DealTaskRepository extends JpaRepository<DealTask, Long> {
    List<DealTask> findByDealIdOrderByCreatedAtDesc(Integer dealId);
}
