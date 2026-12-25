package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadAssignment;
import com.codewithhimanshu.leadscraping.repository.LeadAssignmentRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class LeadAssignmentService {

	@Autowired
	private LeadAssignmentRepository repo;

	@Autowired
	private LeadActivityService activityService;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	private String currentUserEmail() {
		try {
			return appUserService.getLoggedInUserEmail();
		} catch (Exception e) {
			return null;
		}
	}

	public List<LeadAssignment> getAll() {
		Long org = orgId();
		return org != null ? repo.findByOrgIdOrderByAssignedDateDesc(org) : repo.findAll();
	}

	public List<LeadAssignment> getByLead(Integer leadId) {
		return repo.findByLeadIdOrderByAssignedDateDesc(leadId);
	}

	public List<LeadAssignment> getByUser(Long userId) {
		return repo.findByUserIdOrderByAssignedDateDesc(userId);
	}

	public LeadAssignment assign(Integer leadId, Long userId, String userName) {
		LeadAssignment assignment = new LeadAssignment();
		assignment.setLeadId(leadId);
		assignment.setUserId(userId);
		assignment.setUserName(userName);
		assignment.setStatus("ASSIGNED");
		assignment.setAssignedBy(currentUserEmail());
		assignment.setAssignedDate(LocalDateTime.now());
		assignment.setOrgId(orgId());
		LeadAssignment saved = repo.save(assignment);

		activityService.log(leadId, "ASSIGNMENT",
				"Lead assigned to " + (userName != null ? userName : ("user #" + userId)), currentUserEmail());
		return saved;
	}

	public LeadAssignment updateStatus(Long assignmentId, String status) {
		LeadAssignment a = repo.findById(assignmentId)
				.orElseThrow(() -> new RuntimeException("Lead assignment not found: " + assignmentId));
		a.setStatus(status);
		return repo.save(a);
	}

	public LeadAssignment reassign(Integer leadId, Long newUserId, String newUserName) {
		List<LeadAssignment> existing = getByLead(leadId);
		for (LeadAssignment a : existing) {
			if (!"CLOSED".equals(a.getStatus())) {
				a.setStatus("REASSIGNED");
				repo.save(a);
			}
		}
		return assign(leadId, newUserId, newUserName);
	}
}
