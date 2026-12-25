package com.codewithhimanshu.PriceList.repository;

import com.codewithhimanshu.PriceList.entity.SchemeGroup_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SchemeGroup_Repository extends JpaRepository<SchemeGroup_t, Long> {
	List<SchemeGroup_t> findByAccountId(Long accountId);

	List<SchemeGroup_t> findByAccountIdAndIsActiveTrue(Long accountId);
}