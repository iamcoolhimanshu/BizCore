package com.codewithhimanshu.partner.repository;

import com.codewithhimanshu.partner.entity.ChannelPartner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChannelPartnerRepository extends JpaRepository<ChannelPartner, Long> {
	List<ChannelPartner> findByStatusOrderByCreatedAtDesc(String status);

	List<ChannelPartner> findAllByOrderByCreatedAtDesc();

	List<ChannelPartner> findByPartnerTypeOrderByCreatedAtDesc(String partnerType);
}