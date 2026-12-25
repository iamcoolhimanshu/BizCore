package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadActivity;
import com.codewithhimanshu.leadscraping.repository.LeadActivityRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LeadActivityService {

	@Autowired
	private LeadActivityRepository repo;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<LeadActivity> getAll() {
		Long org = orgId();
		return org != null ? repo.findByOrgIdOrderByCreatedAtDesc(org) : repo.findAll();
	}

	public List<LeadActivity> getByLead(Integer leadId) {
		return repo.findByLeadIdOrderByCreatedAtDesc(leadId);
	}

	public LeadActivity log(Integer leadId, String activityType, String notes, String createdBy) {
		LeadActivity activity = new LeadActivity();
		activity.setLeadId(leadId);
		activity.setActivityType(activityType);
		activity.setNotes(notes);
		activity.setCreatedBy(createdBy);
		activity.setOrgId(orgId());
		return repo.save(activity);
	}
}
