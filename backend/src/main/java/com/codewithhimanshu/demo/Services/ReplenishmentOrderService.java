package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ReplenishmentOrderRepository;
import com.codewithhimanshu.demo.Entity.ReplenishmentOrder;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.Date;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ReplenishmentOrderService {

	@Autowired
	private ReplenishmentOrderRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public ReplenishmentOrder save(ReplenishmentOrder data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (data.getOrderNo() == null || data.getOrderNo().isEmpty()) {
			data.setOrderNo("RPL-" + System.currentTimeMillis());
		}
		if (data.getApprovalStatus() == null)
			data.setApprovalStatus("draft");
		if (data.getDispatchStatus() == null)
			data.setDispatchStatus("pending");
		return repository.save(data);
	}

	public List<ReplenishmentOrder> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public ReplenishmentOrder getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public ReplenishmentOrder update(ReplenishmentOrder data, Integer id) {
		ReplenishmentOrder old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getOrderType() != null)
			old.setOrderType(data.getOrderType());
		if (data.getOrgId() != null)
			old.setOrgId(data.getOrgId());
		if (data.getOrgName() != null)
			old.setOrgName(data.getOrgName());
		if (data.getWarehouseId() != null)
			old.setWarehouseId(data.getWarehouseId());
		if (data.getWarehouseName() != null)
			old.setWarehouseName(data.getWarehouseName());
		if (data.getItemId() != null)
			old.setItemId(data.getItemId());
		if (data.getItemName() != null)
			old.setItemName(data.getItemName());
		if (data.getItemCode() != null)
			old.setItemCode(data.getItemCode());
		if (data.getUom() != null)
			old.setUom(data.getUom());
		if (data.getCurrentStock() != null)
			old.setCurrentStock(data.getCurrentStock());
		if (data.getReorderLevel() != null)
			old.setReorderLevel(data.getReorderLevel());
		if (data.getSuggestedQty() != null)
			old.setSuggestedQty(data.getSuggestedQty());
		if (data.getRequestedQty() != null)
			old.setRequestedQty(data.getRequestedQty());
		if (data.getApprovedQty() != null)
			old.setApprovedQty(data.getApprovedQty());
		if (data.getApprovalStatus() != null) {
			old.setApprovalStatus(data.getApprovalStatus());
			if ("approved".equals(data.getApprovalStatus())) {
				old.setApprovedAt(new Date());
			}
		}
		if (data.getApprovedBy() != null)
			old.setApprovedBy(data.getApprovedBy());
		if (data.getApprovalNote() != null)
			old.setApprovalNote(data.getApprovalNote());
		if (data.getDispatchStatus() != null)
			old.setDispatchStatus(data.getDispatchStatus());
		if (data.getExpectedDate() != null)
			old.setExpectedDate(data.getExpectedDate());
		if (data.getDispatchedDate() != null)
			old.setDispatchedDate(data.getDispatchedDate());
		if (data.getRemarks() != null)
			old.setRemarks(data.getRemarks());
		if (data.getPriority() != null)
			old.setPriority(data.getPriority());
		return repository.save(old);
	}

	public List<ReplenishmentOrder> getByStatus(String status) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return repository.findByAccountIdAndApprovalStatus(accountId, status);
	}
}