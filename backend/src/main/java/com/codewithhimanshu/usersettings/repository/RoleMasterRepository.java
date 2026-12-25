package com.codewithhimanshu.usersettings.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.usersettings.entity.RoleMaster;

@Repository
public interface RoleMasterRepository extends JpaRepository<RoleMaster, Long> {
	List<RoleMaster> findByAccountId(Long accountId);

	List<RoleMaster> findByAccountIdAndActiveTrue(Long accountId);

	List<RoleMaster> findByActiveTrue();
}