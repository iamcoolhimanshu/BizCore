package com.codewithhimanshu.pos.repository;

import com.codewithhimanshu.pos.entity.PosAppRelease;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PosAppReleaseRepository extends JpaRepository<PosAppRelease, Long> {
	List<PosAppRelease> findByPosAppConfigIdOrderByIdDesc(Long posAppConfigId);
	Optional<PosAppRelease> findByShareToken(String shareToken);
	List<PosAppRelease> findByIsBaseApkTrueOrderByIdDesc();
	List<PosAppRelease> findAllByOrderByIdDesc();
}
