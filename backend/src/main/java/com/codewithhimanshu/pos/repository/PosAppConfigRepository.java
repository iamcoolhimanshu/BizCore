package com.codewithhimanshu.pos.repository;

import com.codewithhimanshu.pos.entity.PosAppConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PosAppConfigRepository extends JpaRepository<PosAppConfig, Long> {
	Optional<PosAppConfig> findByAppCode(String appCode);
	Optional<PosAppConfig> findByCompanyId(Long companyId);
	Optional<PosAppConfig> findByShopId(Long shopId);
}
