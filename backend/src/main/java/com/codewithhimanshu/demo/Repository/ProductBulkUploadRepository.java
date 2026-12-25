package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.ProductBulkUpload;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductBulkUploadRepository extends JpaRepository<ProductBulkUpload, Integer> {
	List<ProductBulkUpload> findByAccountId(Long accountId);

	List<ProductBulkUpload> findByAccountIdOrderByIdDesc(Long accountId);

	List<ProductBulkUpload> findByAccountIdAndStatus(Long accountId, String status);
}