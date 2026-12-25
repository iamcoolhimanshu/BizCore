package com.codewithhimanshu.uploadmanagement.repository;

import com.codewithhimanshu.uploadmanagement.entity.UploadManagement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UploadManagementRepository extends JpaRepository<UploadManagement, Long> {

    List<UploadManagement> findByAccountIdOrderByUploadedAtDesc(Long accountId);

    List<UploadManagement> findAllByOrderByUploadedAtDesc();

    List<UploadManagement> findByAccountIdAndModuleNameOrderByUploadedAtDesc(Long accountId, String moduleName);
}
