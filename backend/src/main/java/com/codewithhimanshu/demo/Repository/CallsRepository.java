package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.Calls;

@Repository
public interface CallsRepository extends JpaRepository<Calls, Integer> {
	List<Calls> findByLeadId(Integer leadId);

	List<Calls> findByAccountId(Long accountId);
}