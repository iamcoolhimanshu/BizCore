package com.realnet.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.realnet.demo.Entity.ComplaintTicket;

@Repository
public interface ComplaintTicketRepository extends JpaRepository<ComplaintTicket, Integer> {
    List<ComplaintTicket> findByAccountId(Long accountId);
}
