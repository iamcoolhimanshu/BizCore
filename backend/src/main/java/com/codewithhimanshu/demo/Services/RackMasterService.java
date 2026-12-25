package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.RackMaster;
import com.codewithhimanshu.demo.Repository.RackMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RackMasterService {

	@Autowired
	private RackMasterRepository repository;
	@Autowired
	private AppUserServiceImpl appUserService;

	public RackMaster save(RackMaster data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (repository.existsByRackCodeAndWarehouseId(data.getRackCode(), data.getWarehouseId())) {
			throw new RuntimeException("Rack code already exists in this warehouse: " + data.getRackCode());
		}
		return repository.save(data);
	}

	public List<RackMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<RackMaster> getByWarehouse(Integer warehouseId) {
		return repository.findByWarehouseId(warehouseId);
	}

	public RackMaster getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public RackMaster update(RackMaster data, Integer id) {
		RackMaster old = repository.findById(id).orElseThrow(() -> new RuntimeException("Rack not found: " + id));
		if (data.getRackCode() != null)
			old.setRackCode(data.getRackCode());
		if (data.getRackName() != null)
			old.setRackName(data.getRackName());
		if (data.getZone() != null)
			old.setZone(data.getZone());
		if (data.getRowNo() != null)
			old.setRowNo(data.getRowNo());
		if (data.getMaxCapacity() != null)
			old.setMaxCapacity(data.getMaxCapacity());
		if (data.getCapacityUnit() != null)
			old.setCapacityUnit(data.getCapacityUnit());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		return repository.save(old);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}
}