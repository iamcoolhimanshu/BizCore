package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.TagMapping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TagMappingRepository extends JpaRepository<TagMapping, Integer> {
    List<TagMapping> findByAccountId(Long accountId);
    List<TagMapping> findByAccountIdAndEntityTypeAndEntityId(Long accountId, String entityType, Integer entityId);
    List<TagMapping> findByAccountIdAndTagId(Long accountId, Integer tagId);
}
