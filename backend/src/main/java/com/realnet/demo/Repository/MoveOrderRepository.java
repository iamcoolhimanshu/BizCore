package com.realnet.demo.Repository;

import com.realnet.demo.Entity.MoveOrder_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface MoveOrderRepository extends JpaRepository<MoveOrder_t, Long> {
    List<MoveOrder_t> findByAccountIdOrderByCreatedAtDesc(Long accountId);
    List<MoveOrder_t> findByAccountIdAndSequenceNoIsNotNullOrderByIdDesc(Long accountId);
    Optional<MoveOrder_t> findFirstByMoveOrderNoIgnoreCase(String moveOrderNo);
}

