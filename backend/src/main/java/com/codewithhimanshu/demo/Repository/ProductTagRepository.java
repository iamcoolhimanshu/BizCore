package com.codewithhimanshu.demo.Repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.codewithhimanshu.demo.Entity.ProductTag;

@Repository
public interface ProductTagRepository extends JpaRepository<ProductTag, Integer> {
    List<ProductTag> findByAccountId(Long accountId);
    List<ProductTag> findByAccountIdAndTagType(Long accountId, String tagType);
}
