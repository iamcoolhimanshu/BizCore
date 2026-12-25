package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.OfferMasterRepository;
import com.codewithhimanshu.demo.Entity.OfferMaster;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class OfferMasterService {

	@Autowired
	private OfferMasterRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}

	public OfferMaster save(OfferMaster data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		data.setCreatedBy(currentUserId());
		data.setUpdatedBy(currentUserId());
		return repository.save(data);
	}

	public List<OfferMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<OfferMaster> getByStatus(String status) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return repository.findByAccountIdAndStatus(accountId, status);
	}

	public OfferMaster getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public OfferMaster update(OfferMaster data, Integer id) {
		OfferMaster old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getOfferCode() != null)
			old.setOfferCode(data.getOfferCode());
		if (data.getOfferName() != null)
			old.setOfferName(data.getOfferName());
		if (data.getOfferType() != null)
			old.setOfferType(data.getOfferType());
		if (data.getDiscountValue() != null)
			old.setDiscountValue(data.getDiscountValue());
		if (data.getStartDate() != null)
			old.setStartDate(data.getStartDate());
		if (data.getEndDate() != null)
			old.setEndDate(data.getEndDate());
		if (data.getCategoryIds() != null)
			old.setCategoryIds(data.getCategoryIds());
		if (data.getBrandIds() != null)
			old.setBrandIds(data.getBrandIds());
		if (data.getProductIds() != null)
			old.setProductIds(data.getProductIds());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		old.setUpdatedBy(currentUserId());

		return repository.save(old);
	}
}