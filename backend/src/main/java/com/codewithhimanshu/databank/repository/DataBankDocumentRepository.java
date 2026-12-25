package com.codewithhimanshu.databank.repository;

import com.codewithhimanshu.databank.entity.DataBankDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DataBankDocumentRepository extends JpaRepository<DataBankDocument, Long> {

	List<DataBankDocument> findByDatabankIdOrderByIdAsc(Long databankId);

	long countByDatabankId(Long databankId);

	void deleteByDatabankId(Long databankId);
}
