package com.codewithhimanshu.users.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.codewithhimanshu.users.entity.Sys_Accounts;

@Repository
public interface SysAccountRepo extends JpaRepository<Sys_Accounts,Long > {
	
	Sys_Accounts findByEmail(String email);

	long countByMfgTypeId(Long mfgTypeId);

	long countByMfgTypeIgnoreCase(String mfgType);

	java.util.List<Sys_Accounts> findByMfgTypeIdIsNullAndMfgTypeIsNotNull();

}
