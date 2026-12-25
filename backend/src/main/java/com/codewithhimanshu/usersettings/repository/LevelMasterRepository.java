package com.codewithhimanshu.usersettings.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.usersettings.entity.LevelMaster;

@Repository
public interface LevelMasterRepository extends JpaRepository<LevelMaster, Long> {
	List<LevelMaster> findByAccountId(Long accountId);

	List<LevelMaster> findByAccountIdAndActiveTrue(Long accountId);

	List<LevelMaster> findByActiveTrue();
}