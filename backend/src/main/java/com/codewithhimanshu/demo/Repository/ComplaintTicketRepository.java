package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ComplaintTicket;

@Repository
public interface ComplaintTicketRepository extends JpaRepository<ComplaintTicket, Integer> {
    List<ComplaintTicket> findByAccountId(Long accountId);
}
