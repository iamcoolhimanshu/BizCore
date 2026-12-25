package com.codewithhimanshu.customer.service;

import com.codewithhimanshu.customer.entity.ProspectCustomer;
import com.codewithhimanshu.customer.repository.ProspectCustomerRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProspectCustomerService {

	@Autowired
	private ProspectCustomerRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}

	public List<ProspectCustomer> getAll() {
		return repository.findAll();
	}

	public ProspectCustomer getById(Long id) {
		return repository.findById(id).orElseThrow(() -> new RuntimeException("Customer not found: " + id));
	}

	public List<ProspectCustomer> getByStatus(String status) {
		return repository.findByCustomerStatus(status);
	}

	public ProspectCustomer create(ProspectCustomer c) {
		if (c.getCustomerId() == null || c.getCustomerId().trim().isEmpty()) {
			long count = repository.count() + 1;
			c.setCustomerId(String.format("CUST-%04d", count));
		}
		c.setCreatedBy(currentUserId());
		c.setUpdatedBy(currentUserId());
		return repository.save(c);
	}

	public ProspectCustomer update(Long id, ProspectCustomer updated) {
		ProspectCustomer existing = getById(id);
		existing.setCustomerCode(updated.getCustomerCode());
		existing.setLegalName(updated.getLegalName());
		existing.setGstNumber(updated.getGstNumber());
		existing.setBillingAddress(updated.getBillingAddress());
		existing.setShippingAddress(updated.getShippingAddress());
		existing.setPaymentTerms(updated.getPaymentTerms());
		existing.setCreditLimit(updated.getCreditLimit());
		existing.setCustomerStatus(updated.getCustomerStatus());
		existing.setContactPerson(updated.getContactPerson());
		existing.setEmail(updated.getEmail());
		existing.setMobileNumber(updated.getMobileNumber());

		existing.setBillCountryId(updated.getBillCountryId());
		existing.setBillCountryName(updated.getBillCountryName());
		existing.setBillStateId(updated.getBillStateId());
		existing.setBillStateName(updated.getBillStateName());
		existing.setBillRegionId(updated.getBillRegionId());
		existing.setBillRegionName(updated.getBillRegionName());
		existing.setBillDistrictId(updated.getBillDistrictId());
		existing.setBillDistrictName(updated.getBillDistrictName());
		existing.setBillCityId(updated.getBillCityId());
		existing.setBillCityName(updated.getBillCityName());
		existing.setBillAreaId(updated.getBillAreaId());
		existing.setBillAreaName(updated.getBillAreaName());
		existing.setBillTerritoryId(updated.getBillTerritoryId());
		existing.setBillTerritoryName(updated.getBillTerritoryName());
		existing.setBillPincode(updated.getBillPincode());

		existing.setShipCountryId(updated.getShipCountryId());
		existing.setShipCountryName(updated.getShipCountryName());
		existing.setShipStateId(updated.getShipStateId());
		existing.setShipStateName(updated.getShipStateName());
		existing.setShipRegionId(updated.getShipRegionId());
		existing.setShipRegionName(updated.getShipRegionName());
		existing.setShipDistrictId(updated.getShipDistrictId());
		existing.setShipDistrictName(updated.getShipDistrictName());
		existing.setShipCityId(updated.getShipCityId());
		existing.setShipCityName(updated.getShipCityName());
		existing.setShipAreaId(updated.getShipAreaId());
		existing.setShipAreaName(updated.getShipAreaName());
		existing.setShipTerritoryId(updated.getShipTerritoryId());
		existing.setShipTerritoryName(updated.getShipTerritoryName());
		existing.setShipPincode(updated.getShipPincode());

		existing.setUpdatedBy(currentUserId());

		return repository.save(existing);
	}

	public void delete(Long id) {
		repository.deleteById(id);
	}
}
