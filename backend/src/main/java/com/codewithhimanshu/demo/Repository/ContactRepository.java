package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.Contact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Integer> {

	List<Contact> findByAccountId(Long accountId);

	@Query("SELECT c FROM Contact c WHERE c.accountId = :accountId AND c.management_type_id = :typeId")
	List<Contact> findByAccountIdAndManagementTypeId(@Param("accountId") Long accountId,
			@Param("typeId") Integer typeId);

	@Query("SELECT c FROM Contact c WHERE c.management_type_id = :managementTypeId")
	List<Contact> findByManagementTypeId(@Param("managementTypeId") Integer managementTypeId);
}