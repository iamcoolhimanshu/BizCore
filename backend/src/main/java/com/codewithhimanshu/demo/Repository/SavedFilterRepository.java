package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.SavedFilter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SavedFilterRepository extends JpaRepository<SavedFilter, Integer> {

    // Per-user + per-module (primary query)
    List<SavedFilter> findByModuleAndUserId(String module, Long userId);

    // Fallback: account-level (when userId not set)
    List<SavedFilter> findByModuleAndAccountId(String module, Long accountId);

    // Super-admin fallback
    List<SavedFilter> findByModule(String module);
}