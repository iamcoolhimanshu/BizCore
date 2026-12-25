package com.codewithhimanshu.partner.repository;

import com.codewithhimanshu.partner.entity.ReferralPartner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReferralPartnerRepository extends JpaRepository<ReferralPartner, Long> {
	List<ReferralPartner> findByStatusOrderByCreatedAtDesc(String status);

	List<ReferralPartner> findAllByOrderByCreatedAtDesc();

	Optional<ReferralPartner> findByReferralCode(String referralCode);

	boolean existsByReferralCode(String referralCode);
}