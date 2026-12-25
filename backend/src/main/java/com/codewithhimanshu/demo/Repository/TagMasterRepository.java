package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.TagMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TagMasterRepository extends JpaRepository<TagMaster, Integer> {
    List<TagMaster> findByAccountId(Long accountId);
    List<TagMaster> findByAccountIdAndStatus(Long accountId, String status);
    List<TagMaster> findByAccountIdAndTagType(Long accountId, String tagType);
    List<TagMaster> findByAccountIdAndTagScope(Long accountId, String tagScope);
}
