package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.ProductFamily;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductFamilyRepository extends JpaRepository<ProductFamily, Integer> {
    List<ProductFamily> findByAccountId(Long accountId);
    List<ProductFamily> findByAccountIdAndStatus(Long accountId, String status);
    List<ProductFamily> findByAccountIdAndCategoryId(Long accountId, Integer categoryId);
    List<ProductFamily> findByAccountIdAndBrandId(Long accountId, Integer brandId);
}
