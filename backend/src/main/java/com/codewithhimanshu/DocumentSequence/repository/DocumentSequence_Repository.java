package com.codewithhimanshu.DocumentSequence.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.DocumentSequence.entity.DocumentSequence_t;

import java.util.List;
import java.util.Optional;

@Repository
public interface DocumentSequence_Repository extends JpaRepository<DocumentSequence_t, Long> {

	List<DocumentSequence_t> findByAccountId(Long accountId);

	Optional<DocumentSequence_t> findBySequenceCode(String sequenceCode);

	Optional<DocumentSequence_t> findBySequenceCodeAndAccountId(String sequenceCode, Long accountId);

	boolean existsBySequenceCode(String sequenceCode);

	boolean existsBySequenceCodeAndAccountId(String sequenceCode, Long accountId);

	@Query("SELECT COUNT(d) > 0 FROM DocumentSequence_t d WHERE d.sequenceCode = :sequenceCode AND d.accountId IS NULL")
	boolean existsBySequenceCodeAndAccountIdIsNull(@Param("sequenceCode") String sequenceCode);

	@Modifying
	@Query("UPDATE DocumentSequence_t d SET d.currentNo = d.currentNo + 1 WHERE d.id = :id")
	int incrementCurrentNo(Long id);
}