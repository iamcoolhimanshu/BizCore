package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.BinMaster;
import com.codewithhimanshu.demo.Repository.BinMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class BinMasterService {

	@Autowired
	private BinMasterRepository repository;
	@Autowired
	private AppUserServiceImpl appUserService;

	public BinMaster save(BinMaster data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (repository.existsByBinCodeAndRackId(data.getBinCode(), data.getRackId())) {
			throw new RuntimeException("Bin code already exists on rack: " + data.getBinCode());
		}
		if (data.getOccupancyStatus() == null)
			data.setOccupancyStatus("EMPTY");
		return repository.save(data);
	}

	public List<BinMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<BinMaster> getByRack(Integer rackId) {
		return repository.findByRackId(rackId);
	}

	public List<BinMaster> getByWarehouse(Integer warehouseId) {
		return repository.findByWarehouseId(warehouseId);
	}

	public List<BinMaster> getEmptyBins(Integer warehouseId) {
		return repository.findByWarehouseIdAndOccupancyStatus(warehouseId, "EMPTY");
	}

	public BinMaster getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public BinMaster update(BinMaster data, Integer id) {
		BinMaster old = repository.findById(id).orElseThrow(() -> new RuntimeException("Bin not found: " + id));
		if (data.getBinName() != null)
			old.setBinName(data.getBinName());
		if (data.getShelfNo() != null)
			old.setShelfNo(data.getShelfNo());
		if (data.getMaxWeight() != null)
			old.setMaxWeight(data.getMaxWeight());
		if (data.getMaxVolume() != null)
			old.setMaxVolume(data.getMaxVolume());
		if (data.getOccupancyStatus() != null)
			old.setOccupancyStatus(data.getOccupancyStatus());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		return repository.save(old);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}
}