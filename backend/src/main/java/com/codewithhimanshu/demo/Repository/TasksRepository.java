package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.Tasks;

@Repository
public interface TasksRepository extends JpaRepository<Tasks, Integer> {
	List<Tasks> findByPresales(String presales);

	List<Tasks> findByLeadId(Integer leadId);

	// ✅ Account-level data isolation
	List<Tasks> findByAccountId(Long accountId);
}