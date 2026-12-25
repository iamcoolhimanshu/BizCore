package com.codewithhimanshu.demo.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.Documents;

@Repository
public interface DocumentsRepository extends JpaRepository<Documents, Integer> {
	
	List<Documents> findByAccountId(Long accountId);

	Optional<Documents> findByPublicToken(String token);
}