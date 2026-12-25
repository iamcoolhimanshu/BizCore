package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.Putaway_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PutawayRepository extends JpaRepository<Putaway_t, Long> {
	List<Putaway_t> findByAccountIdOrderByCreatedAtDesc(Long accountId);

	List<Putaway_t> findByStatus(String status);

	List<Putaway_t> findByStatusAndAccountId(String status, Long accountId);
}
