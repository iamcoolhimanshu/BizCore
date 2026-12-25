package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadAddress;
import com.codewithhimanshu.leadscraping.repository.LeadAddressRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LeadAddressService {

	@Autowired
	private LeadAddressRepository repo;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<LeadAddress> getAll() {
		Long org = orgId();
		return org != null ? repo.findByOrgId(org) : repo.findAll();
	}

	public List<LeadAddress> getByLead(Integer leadId) {
		return repo.findByLeadId(leadId);
	}

	public LeadAddress getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("Lead address not found: " + id));
	}

	public LeadAddress create(LeadAddress in) {
		in.setAddressId(null);
		in.setOrgId(orgId());
		return repo.save(in);
	}

	public LeadAddress update(Long id, LeadAddress in) {
		LeadAddress existing = getById(id);
		existing.setAddressType(in.getAddressType());
		existing.setAddressLine1(in.getAddressLine1());
		existing.setAddressLine2(in.getAddressLine2());
		existing.setCity(in.getCity());
		existing.setState(in.getState());
		existing.setCountry(in.getCountry());
		existing.setPincode(in.getPincode());
		existing.setLatitude(in.getLatitude());
		existing.setLongitude(in.getLongitude());
		return repo.save(existing);
	}

	public void delete(Long id) {
		repo.deleteById(id);
	}
}
