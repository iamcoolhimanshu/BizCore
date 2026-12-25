package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.ProductAiParseJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductAiParseJobRepository extends JpaRepository<ProductAiParseJob, Integer> {

	List<ProductAiParseJob> findByAccountIdOrderByIdDesc(Long accountId);

	List<ProductAiParseJob> findByAccountIdAndStatus(Long accountId, String status);
}