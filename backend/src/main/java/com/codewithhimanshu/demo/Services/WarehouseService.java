package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.WarehouseRepository;
import com.codewithhimanshu.demo.Entity.Warehouse;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class WarehouseService {

	@Autowired
	private WarehouseRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public Warehouse save(Warehouse data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<Warehouse> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public Warehouse getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public Warehouse update(Warehouse data, Integer id) {
		Warehouse old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getWarehouseName() != null)
			old.setWarehouseName(data.getWarehouseName());
		if (data.getWarehouseCode() != null)
			old.setWarehouseCode(data.getWarehouseCode());
		if (data.getWarehouseType() != null)
			old.setWarehouseType(data.getWarehouseType());
		if (data.getOrgId() != null)
			old.setOrgId(data.getOrgId());
		if (data.getOrgName() != null)
			old.setOrgName(data.getOrgName());
		if (data.getAddressLine1() != null)
			old.setAddressLine1(data.getAddressLine1());
		if (data.getAddressLine2() != null)
			old.setAddressLine2(data.getAddressLine2());
		if (data.getCity() != null)
			old.setCity(data.getCity());
		if (data.getState() != null)
			old.setState(data.getState());
		if (data.getPincode() != null)
			old.setPincode(data.getPincode());
		if (data.getCountry() != null)
			old.setCountry(data.getCountry());
		if (data.getManagerName() != null)
			old.setManagerName(data.getManagerName());
		if (data.getContactPhone() != null)
			old.setContactPhone(data.getContactPhone());
		if (data.getContactEmail() != null)
			old.setContactEmail(data.getContactEmail());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getTotalCapacity() != null)
			old.setTotalCapacity(data.getTotalCapacity());
		if (data.getCapacityUnit() != null)
			old.setCapacityUnit(data.getCapacityUnit());
		return repository.save(old);
	}
}