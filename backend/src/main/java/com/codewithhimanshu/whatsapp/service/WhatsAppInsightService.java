package com.codewithhimanshu.whatsapp.service;

import com.codewithhimanshu.whatsapp.entity.WhatsAppInsight;
import com.codewithhimanshu.whatsapp.repository.WhatsAppInsightRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WhatsAppInsightService {

	@Autowired
	private WhatsAppInsightRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public WhatsAppInsight save(WhatsAppInsight data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<WhatsAppInsight> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountId(accountId);
	}

	public List<WhatsAppInsight> getByGroupId(String groupId) {
		return repository.findByGroupId(groupId);
	}

	public WhatsAppInsight getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public WhatsAppInsight update(WhatsAppInsight data, Integer id) {
		WhatsAppInsight old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getGroup_id() != null)
			old.setGroup_id(data.getGroup_id());
		if (data.getInsight_type() != null)
			old.setInsight_type(data.getInsight_type());
		if (data.getSummary() != null)
			old.setSummary(data.getSummary());
		if (data.getAction_items() != null)
			old.setAction_items(data.getAction_items());
		if (data.getRisk_level() != null)
			old.setRisk_level(data.getRisk_level());
		if (data.getBuying_signal() != null)
			old.setBuying_signal(data.getBuying_signal());
		if (data.getSentiment() != null)
			old.setSentiment(data.getSentiment());
		if (data.getGenerated_date() != null)
			old.setGenerated_date(data.getGenerated_date());
		return repository.save(old);
	}

	public void delete(Integer id) {
		repository.deleteById(id);
	}
}
