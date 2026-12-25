package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.SkuMasterRepository;
import com.codewithhimanshu.demo.Entity.SkuMaster;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SkuMasterService {

	@Autowired
	private SkuMasterRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public SkuMaster Savedata(SkuMaster data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return Repository.save(data);
	}

	public List<SkuMaster> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return Repository.findAll();
		return Repository.findByAccountId(accountId);
	}

	public List<SkuMaster> getByType(String skuType) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return Repository.findAll();
		return Repository.findByAccountIdAndSkuType(accountId, skuType);
	}

	public SkuMaster getdetailsbyId(Integer id) {
		return Repository.findById(id).orElse(null);
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
	}

	public SkuMaster update(SkuMaster data, Integer id) {
		SkuMaster old = Repository.findById(id).orElse(null);
		if (old == null)
			return data;

		if (data.getSkuType() != null)
			old.setSkuType(data.getSkuType());
		if (data.getItemCode() != null)
			old.setItemCode(data.getItemCode());
		if (data.getItemName() != null)
			old.setItemName(data.getItemName());
		if (data.getItemDescription() != null)
			old.setItemDescription(data.getItemDescription());
		if (data.getSkuName() != null)
			old.setSkuName(data.getSkuName());
		if (data.getSkuCode() != null)
			old.setSkuCode(data.getSkuCode());
		if (data.getSkuDescription() != null)
			old.setSkuDescription(data.getSkuDescription());

		return Repository.save(old);
	}
}
