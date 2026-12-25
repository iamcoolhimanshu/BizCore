package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.StockTransferRepository;
import com.codewithhimanshu.demo.Entity.StockTransfer;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.Date;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class StockTransferService {

	@Autowired
	private StockTransferRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public StockTransfer save(StockTransfer data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (data.getTransferNo() == null || data.getTransferNo().isEmpty()) {
			data.setTransferNo("TRF-" + System.currentTimeMillis());
		}
		if (data.getStatus() == null)
			data.setStatus("draft");
		return repository.save(data);
	}

	public List<StockTransfer> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public StockTransfer getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public StockTransfer update(StockTransfer data, Integer id) {
		StockTransfer old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getTransferType() != null)
			old.setTransferType(data.getTransferType());
		if (data.getSourceOrgId() != null)
			old.setSourceOrgId(data.getSourceOrgId());
		if (data.getSourceOrgName() != null)
			old.setSourceOrgName(data.getSourceOrgName());
		if (data.getSourceWarehouseId() != null)
			old.setSourceWarehouseId(data.getSourceWarehouseId());
		if (data.getSourceWarehouseName() != null)
			old.setSourceWarehouseName(data.getSourceWarehouseName());
		if (data.getDestOrgId() != null)
			old.setDestOrgId(data.getDestOrgId());
		if (data.getDestOrgName() != null)
			old.setDestOrgName(data.getDestOrgName());
		if (data.getDestWarehouseId() != null)
			old.setDestWarehouseId(data.getDestWarehouseId());
		if (data.getDestWarehouseName() != null)
			old.setDestWarehouseName(data.getDestWarehouseName());
		if (data.getItemId() != null)
			old.setItemId(data.getItemId());
		if (data.getItemName() != null)
			old.setItemName(data.getItemName());
		if (data.getItemCode() != null)
			old.setItemCode(data.getItemCode());
		if (data.getBatchNo() != null)
			old.setBatchNo(data.getBatchNo());
		if (data.getUom() != null)
			old.setUom(data.getUom());
		if (data.getRequestedQty() != null)
			old.setRequestedQty(data.getRequestedQty());
		if (data.getDispatchedQty() != null)
			old.setDispatchedQty(data.getDispatchedQty());
		if (data.getReceivedQty() != null)
			old.setReceivedQty(data.getReceivedQty());
		if (data.getStatus() != null) {
			old.setStatus(data.getStatus());
			if ("dispatched".equals(data.getStatus()))
				old.setDispatchedAt(new Date());
			if ("received".equals(data.getStatus())) {
				old.setReceivedAt(new Date());
				if (old.getDispatchedQty() != null && old.getReceivedQty() != null)
					old.setShortageQty(old.getDispatchedQty() - old.getReceivedQty());
			}
		}
		if (data.getExpectedDate() != null)
			old.setExpectedDate(data.getExpectedDate());
		if (data.getRequestedBy() != null)
			old.setRequestedBy(data.getRequestedBy());
		if (data.getApprovedBy() != null)
			old.setApprovedBy(data.getApprovedBy());
		if (data.getDispatchedBy() != null)
			old.setDispatchedBy(data.getDispatchedBy());
		if (data.getReceivedBy() != null)
			old.setReceivedBy(data.getReceivedBy());
		if (data.getVehicleNo() != null)
			old.setVehicleNo(data.getVehicleNo());
		if (data.getDriverName() != null)
			old.setDriverName(data.getDriverName());
		if (data.getTrackingRef() != null)
			old.setTrackingRef(data.getTrackingRef());
		if (data.getRemarks() != null)
			old.setRemarks(data.getRemarks());
		return repository.save(old);
	}
}