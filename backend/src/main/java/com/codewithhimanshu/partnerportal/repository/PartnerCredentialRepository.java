package com.codewithhimanshu.partnerportal.repository;

import com.codewithhimanshu.partnerportal.entity.PartnerCredential_t;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PartnerCredentialRepository extends JpaRepository<PartnerCredential_t, Long> {

    /** All active credentials for a user in an account */
    List<PartnerCredential_t> findByAccountIdAndUserIdAndIsActiveTrue(Long accountId, Long userId);

    /** Find a specific platform credential for a user */
    Optional<PartnerCredential_t> findByAccountIdAndUserIdAndPlatformKeyAndIsActiveTrue(
            Long accountId, Long userId, String platformKey);

    /** All credentials for an account (admin view) */
    List<PartnerCredential_t> findByAccountIdAndIsActiveTrue(Long accountId);

    /** Check existence */
    boolean existsByAccountIdAndUserIdAndPlatformKeyAndIsActiveTrue(
            Long accountId, Long userId, String platformKey);
}
