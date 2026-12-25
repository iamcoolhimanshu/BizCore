package com.codewithhimanshu.department.service;

import com.codewithhimanshu.department.entity.Department;
import com.codewithhimanshu.department.repository.CrmDepartmentRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DepartmentService {

	@Autowired
	private CrmDepartmentRepository departmentRepository;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long accountId() {
		return appUserService.getLoggedInUserAccountId();
	}

	private Long userId() {
		return appUserService.getLoggedInUserId();
	}

	public List<Department> getAll() {
		Long acc = accountId();
		if (acc != null) {
			return departmentRepository.findByAccountIdOrderByIdDesc(acc);
		}
		return departmentRepository.findAll();
	}

	public List<Department> getActive() {
		Long acc = accountId();
		if (acc != null) {
			return departmentRepository.findByAccountIdAndStatusOrderByIdDesc(acc, "ACTIVE");
		}
		return departmentRepository.findByStatus("ACTIVE");
	}

	public Department getById(Long id) {
		return departmentRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Department not found with ID: " + id));
	}

	@Transactional
	public Department create(Department dept) {
		Long acc = accountId();
		if (acc != null) dept.setAccountId(acc);
		dept.setCreatedBy(userId());
		dept.setUpdatedBy(userId());
		if (dept.getStatus() == null || dept.getStatus().trim().isEmpty()) {
			dept.setStatus("ACTIVE");
		}
		return departmentRepository.save(dept);
	}

	@Transactional
	public Department update(Long id, Department body) {
		Department dept = getById(id);
		if (body.getDepartmentCode() != null) dept.setDepartmentCode(body.getDepartmentCode());
		if (body.getDepartmentName() != null) dept.setDepartmentName(body.getDepartmentName());
		dept.setDepartmentType(body.getDepartmentType());
		dept.setDepartmentHead(body.getDepartmentHead());
		dept.setParentDepartment(body.getParentDepartment());
		dept.setLocationBranch(body.getLocationBranch());
		dept.setDescription(body.getDescription());
		if (body.getStatus() != null) dept.setStatus(body.getStatus());
		dept.setUpdatedBy(userId());
		return departmentRepository.save(dept);
	}

	@Transactional
	public void delete(Long id) {
		departmentRepository.deleteById(id);
	}
}
