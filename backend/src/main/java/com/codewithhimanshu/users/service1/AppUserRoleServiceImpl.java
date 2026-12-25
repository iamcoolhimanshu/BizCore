package com.codewithhimanshu.users.service1;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.codewithhimanshu.users.entity1.AppUserRole;
import com.codewithhimanshu.users.repository1.AppUserRoleRepository;

@Service
public class AppUserRoleServiceImpl {
	private AppUserRoleRepository appUserRoleRepository;
	private AppUserServiceImpl appUserServiceImpl;
	@Autowired
	public AppUserRoleServiceImpl(AppUserRoleRepository appUserRoleRepository,
			AppUserServiceImpl appUserServiceImpl) {
		super();
		this.appUserRoleRepository = appUserRoleRepository;
		this.appUserServiceImpl = appUserServiceImpl;
		
	}
	public List<AppUserRole> getAll(){
		List<AppUserRole> list = appUserRoleRepository.findAll(Sort.by(Sort.Direction.ASC, "usrGrp"));
		boolean hasRisUsers = list.stream().anyMatch(r -> r.getGroupName() != null && r.getGroupName().equalsIgnoreCase("RIS_USERS"));
		if (!hasRisUsers) {
			try {
				AppUserRole risRole = new AppUserRole();
				risRole.setGroupName("RIS_USERS");
				risRole.setGroupDesc("Real IT Solutions standard users role with customized menu access");
				risRole.setStatus("Active");
				risRole = appUserRoleRepository.save(risRole);
				list.add(risRole);
			} catch (Exception e) {
				AppUserRole virtual = new AppUserRole();
				virtual.setUsrGrp(9999L);
				virtual.setGroupName("RIS_USERS");
				virtual.setGroupDesc("Real IT Solutions standard users role with customized menu access");
				virtual.setStatus("Active");
				list.add(virtual);
			}
		}
		return list;
	}
	public Optional<AppUserRole> getOne(Long id){
		return appUserRoleRepository.findById(id);
	}
	public AppUserRole addOne(AppUserRole appUserRole) {
//		String createdBy = appUserServiceImpl.getLoggedInUser().getUsername();
//		String updatedBy = createdBy;
//		appUserRole.setCreateby(createdBy);
//		appUserRole.setUpdateby(updatedBy);
		return appUserRoleRepository.save(appUserRole);
	}
	public AppUserRole updateOne(AppUserRole appUserRole) {
		String updatedBy = appUserServiceImpl.getLoggedInUser().getUsername();
		appUserRole.setUpdateby(updatedBy);
		return appUserRoleRepository.save(appUserRole);
	}
}
