package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.CustomerMasterRepository;
import com.codewithhimanshu.demo.Entity.CustomerMaster;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CustomerMasterService {

	@Autowired
	private CustomerMasterRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public CustomerMaster save(CustomerMaster data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);

		if (data.getId() == null && accountId != null) {
			if (data.getEmail() != null && !data.getEmail().isBlank()) {
				boolean emailExists = repository.existsByEmailIgnoreCaseAndAccountId(data.getEmail().trim(), accountId);
				if (emailExists) {
					throw new ResponseStatusException(HttpStatus.CONFLICT,
							"A customer with this email already exists.");
				}
			}
			if (data.getCompanyName() != null && !data.getCompanyName().isBlank() && data.getContactName() != null
					&& !data.getContactName().isBlank()) {
				boolean nameExists = repository.existsByCompanyNameIgnoreCaseAndContactNameIgnoreCaseAndAccountId(
						data.getCompanyName().trim(), data.getContactName().trim(), accountId);
				if (nameExists) {
					throw new ResponseStatusException(HttpStatus.CONFLICT,
							"A customer with this company and contact name already exists.");
				}
			}
		}

		if (Boolean.TRUE.equals(data.getSameAsBilling())) {
			copyBillingToShipping(data);
		}

		return repository.save(data);
	}

	public List<CustomerMaster> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public CustomerMaster getByEmail(String email) {
		return repository.findByEmail(email).orElse(null);
	}

	public List<CustomerMaster> getByStatus(String status) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return repository.findByAccountIdAndStatus(accountId, status);
	}

	public List<CustomerMaster> getByCustomerType(String customerType) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return repository.findByAccountIdAndCustomerType(accountId, customerType);
	}

	public List<CustomerMaster> getByCountry(String country) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return repository.findByAccountIdAndCountry(accountId, country);
	}

	public List<CustomerMaster> getByBillingTerritory(Long territoryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return repository.findByBillTerritoryIdAndAccountId(territoryId, accountId);
	}

	public List<CustomerMaster> getByBillingCountry(Long countryId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return repository.findByBillCountryIdAndAccountId(countryId, accountId);
	}

	public CustomerMaster getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public CustomerMaster update(CustomerMaster data, Integer id) {
		CustomerMaster old = repository.findById(id).orElse(null);
		if (old == null)
			return data;

		if (data.getCustomerType() != null)
			old.setCustomerType(data.getCustomerType());
		if (data.getCompanyName() != null)
			old.setCompanyName(data.getCompanyName());
		if (data.getContactName() != null)
			old.setContactName(data.getContactName());
		if (data.getEmail() != null)
			old.setEmail(data.getEmail());
		if (data.getPhone() != null)
			old.setPhone(data.getPhone());
		if (data.getTimezone() != null)
			old.setTimezone(data.getTimezone());
		if (data.getCountry() != null)
			old.setCountry(data.getCountry());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getSameAsBilling() != null)
			old.setSameAsBilling(data.getSameAsBilling());

		if (data.getBillCountryId() != null)
			old.setBillCountryId(data.getBillCountryId());
		if (data.getBillCountryName() != null)
			old.setBillCountryName(data.getBillCountryName());
		if (data.getBillStateId() != null)
			old.setBillStateId(data.getBillStateId());
		if (data.getBillStateName() != null)
			old.setBillStateName(data.getBillStateName());
		if (data.getBillRegionId() != null)
			old.setBillRegionId(data.getBillRegionId());
		if (data.getBillRegionName() != null)
			old.setBillRegionName(data.getBillRegionName());
		if (data.getBillDistrictId() != null)
			old.setBillDistrictId(data.getBillDistrictId());
		if (data.getBillDistrictName() != null)
			old.setBillDistrictName(data.getBillDistrictName());
		if (data.getBillCityId() != null)
			old.setBillCityId(data.getBillCityId());
		if (data.getBillCityName() != null)
			old.setBillCityName(data.getBillCityName());
		if (data.getBillAreaId() != null)
			old.setBillAreaId(data.getBillAreaId());
		if (data.getBillAreaName() != null)
			old.setBillAreaName(data.getBillAreaName());
		if (data.getBillTerritoryId() != null)
			old.setBillTerritoryId(data.getBillTerritoryId());
		if (data.getBillTerritoryName() != null)
			old.setBillTerritoryName(data.getBillTerritoryName());
		if (data.getBillRouteId() != null)
			old.setBillRouteId(data.getBillRouteId());
		if (data.getBillRouteName() != null)
			old.setBillRouteName(data.getBillRouteName());
		if (data.getBillStreet() != null)
			old.setBillStreet(data.getBillStreet());
		if (data.getBillPostalCode() != null)
			old.setBillPostalCode(data.getBillPostalCode());

		if (Boolean.TRUE.equals(data.getSameAsBilling())) {
			copyBillingToShipping(old);
		} else {
			if (data.getShipCountryId() != null)
				old.setShipCountryId(data.getShipCountryId());
			if (data.getShipCountryName() != null)
				old.setShipCountryName(data.getShipCountryName());
			if (data.getShipStateId() != null)
				old.setShipStateId(data.getShipStateId());
			if (data.getShipStateName() != null)
				old.setShipStateName(data.getShipStateName());
			if (data.getShipRegionId() != null)
				old.setShipRegionId(data.getShipRegionId());
			if (data.getShipRegionName() != null)
				old.setShipRegionName(data.getShipRegionName());
			if (data.getShipDistrictId() != null)
				old.setShipDistrictId(data.getShipDistrictId());
			if (data.getShipDistrictName() != null)
				old.setShipDistrictName(data.getShipDistrictName());
			if (data.getShipCityId() != null)
				old.setShipCityId(data.getShipCityId());
			if (data.getShipCityName() != null)
				old.setShipCityName(data.getShipCityName());
			if (data.getShipAreaId() != null)
				old.setShipAreaId(data.getShipAreaId());
			if (data.getShipAreaName() != null)
				old.setShipAreaName(data.getShipAreaName());
			if (data.getShipTerritoryId() != null)
				old.setShipTerritoryId(data.getShipTerritoryId());
			if (data.getShipTerritoryName() != null)
				old.setShipTerritoryName(data.getShipTerritoryName());
			if (data.getShipRouteId() != null)
				old.setShipRouteId(data.getShipRouteId());
			if (data.getShipRouteName() != null)
				old.setShipRouteName(data.getShipRouteName());
			if (data.getShipStreet() != null)
				old.setShipStreet(data.getShipStreet());
			if (data.getShipPostalCode() != null)
				old.setShipPostalCode(data.getShipPostalCode());
		}

		return repository.save(old);
	}

	private void copyBillingToShipping(CustomerMaster c) {
		c.setShipCountryId(c.getBillCountryId());
		c.setShipCountryName(c.getBillCountryName());
		c.setShipStateId(c.getBillStateId());
		c.setShipStateName(c.getBillStateName());
		c.setShipRegionId(c.getBillRegionId());
		c.setShipRegionName(c.getBillRegionName());
		c.setShipDistrictId(c.getBillDistrictId());
		c.setShipDistrictName(c.getBillDistrictName());
		c.setShipCityId(c.getBillCityId());
		c.setShipCityName(c.getBillCityName());
		c.setShipAreaId(c.getBillAreaId());
		c.setShipAreaName(c.getBillAreaName());
		c.setShipTerritoryId(c.getBillTerritoryId());
		c.setShipTerritoryName(c.getBillTerritoryName());
		c.setShipRouteId(c.getBillRouteId());
		c.setShipRouteName(c.getBillRouteName());
		c.setShipStreet(c.getBillStreet());
		c.setShipPostalCode(c.getBillPostalCode());
	}
}