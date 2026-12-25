package com.codewithhimanshu.demo.Repository;

import com.codewithhimanshu.demo.Entity.ContactManagementType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContactManagementTypeRepository extends JpaRepository<ContactManagementType, Integer> {
	List<ContactManagementType> findByStatusTrue();
}