package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.Shipment_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ShipmentRepository extends JpaRepository<Shipment_t, Long> {
    List<Shipment_t> findByAccountIdOrderByCreatedAtDesc(Long accountId);
}
