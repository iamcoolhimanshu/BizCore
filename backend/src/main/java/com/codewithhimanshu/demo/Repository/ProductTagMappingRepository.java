package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ProductTagMapping;

@Repository
public interface ProductTagMappingRepository extends JpaRepository<ProductTagMapping, Integer> {
    List<ProductTagMapping> findByAccountId(Long accountId);
    List<ProductTagMapping> findByProductId(Integer productId);
    List<ProductTagMapping> findByTagId(Integer tagId);
    void deleteByProductIdAndTagId(Integer productId, Integer tagId);
}
