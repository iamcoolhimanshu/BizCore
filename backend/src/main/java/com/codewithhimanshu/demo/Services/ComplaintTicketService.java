package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ComplaintTicketRepository;
import com.codewithhimanshu.demo.Entity.ComplaintTicket;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ComplaintTicketService {

	@Autowired
	private ComplaintTicketRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public ComplaintTicket savedata(ComplaintTicket data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);
		return repository.save(data);
	}

	public List<ComplaintTicket> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public ComplaintTicket getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public ComplaintTicket update(ComplaintTicket data, Integer id) {
		ComplaintTicket old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getTicket_ref() != null)
			old.setTicket_ref(data.getTicket_ref());
		if (data.getCustomer_name() != null)
			old.setCustomer_name(data.getCustomer_name());
		if (data.getContact_id() != null)
			old.setContact_id(data.getContact_id());
		if (data.getIssue_summary() != null)
			old.setIssue_summary(data.getIssue_summary());
		if (data.getCategory() != null)
			old.setCategory(data.getCategory());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getPriority() != null)
			old.setPriority(data.getPriority());
		if (data.getSla_hours() != null)
			old.setSla_hours(data.getSla_hours());
		if (data.getSla_due() != null)
			old.setSla_due(data.getSla_due());
		if (data.getAssigned_agent() != null)
			old.setAssigned_agent(data.getAssigned_agent());
		if (data.getReturn_ref() != null)
			old.setReturn_ref(data.getReturn_ref());
		if (data.getResolution_notes() != null)
			old.setResolution_notes(data.getResolution_notes());
		old.setUpdatedBy(currentUserId());
		return repository.save(old);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}
