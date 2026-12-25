package com.codewithhimanshu.department.repository;

import com.codewithhimanshu.department.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository("crmDepartmentRepository")
public interface CrmDepartmentRepository extends JpaRepository<Department, Long> {
	List<Department> findByAccountIdOrderByIdDesc(Long accountId);
	List<Department> findByAccountIdAndStatusOrderByIdDesc(Long accountId, String status);
	List<Department> findByStatus(String status);
}
