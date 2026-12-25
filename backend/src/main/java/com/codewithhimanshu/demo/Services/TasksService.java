package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.TasksRepository;
import com.codewithhimanshu.demo.Entity.Tasks;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class TasksService {

	@Autowired
	private TasksRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public Tasks Savedata(Tasks data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null) {
			data.setAccountId(accountId);
		}
		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);
		return Repository.save(data);
	}
	
	

	public List<Tasks> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {
			return Repository.findAll();
		}
		return Repository.findByAccountId(accountId);
	}

	public List<Tasks> getByLeadId(Integer leadId) {
		return Repository.findByLeadId(leadId);
	}

	public Tasks getdetailsbyId(Integer id) {
		return Repository.findById(id).orElse(null);
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
	}

	public Tasks update(Tasks data, Integer id) {
		Tasks old = Repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getSubject() != null)
			old.setSubject(data.getSubject());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getPriority() != null)
			old.setPriority(data.getPriority());
		if (data.getDue_date() != null)
			old.setDue_date(data.getDue_date());
		if (data.getTask_owner() != null)
			old.setTask_owner(data.getTask_owner());
		if (data.getDescription() != null)
			old.setDescription(data.getDescription());
		if (data.getContact() != null)
			old.setContact(data.getContact());
		if (data.getCompany() != null)
			old.setCompany(data.getCompany());
		if (data.getLeadId() != null)
			old.setLeadId(data.getLeadId());
		old.setUpdatedBy(currentUserId());
		return Repository.save(old);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}