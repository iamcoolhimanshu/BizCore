package com.realnet.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.realnet.demo.Entity.ProductImportError;

@Repository
public interface ProductImportErrorRepository extends JpaRepository<ProductImportError, Integer> {
    List<ProductImportError> findByAccountId(Long accountId);
    List<ProductImportError> findByJobId(Integer jobId);
    List<ProductImportError> findByAccountIdAndJobId(Long accountId, Integer jobId);
    long countByJobId(Integer jobId);
}
