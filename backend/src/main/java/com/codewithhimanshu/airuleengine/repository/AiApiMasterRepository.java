package com.codewithhimanshu.airuleengine.repository;

import com.codewithhimanshu.airuleengine.entity.AiApiMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AiApiMasterRepository extends JpaRepository<AiApiMaster, Long> {

    List<AiApiMaster> findByIsActive(String isActive);

    List<AiApiMaster> findByAccountId(Long accountId);

    List<AiApiMaster> findByAccountIdAndIsActive(Long accountId, String isActive);
}
