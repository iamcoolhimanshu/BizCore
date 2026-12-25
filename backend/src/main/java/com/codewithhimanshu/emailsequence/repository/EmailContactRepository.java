package com.codewithhimanshu.emailsequence.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.emailsequence.entity.EmailContact;

@Repository
public interface EmailContactRepository extends JpaRepository<EmailContact, Integer> {

	@Query("SELECT e FROM EmailContact e WHERE e.accountId = :accountId")
	List<EmailContact> findByAccountId(@Param("accountId") Long accountId);

	@Query("SELECT e FROM EmailContact e WHERE e.list_id = :listId")
	List<EmailContact> findByListId(@Param("listId") String listId);
}
