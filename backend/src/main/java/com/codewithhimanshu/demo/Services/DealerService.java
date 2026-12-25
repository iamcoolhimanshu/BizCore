package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.DealerRepository;
import com.codewithhimanshu.demo.Entity.Dealer;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class DealerService {

	@Autowired
	private DealerRepository Repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public Dealer Savedata(Dealer data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null) {
			data.setAccountId(accountId);
		}

		String s = data.getStatus() != null ? data.getStatus() : data.getDealer_status();
		if (s != null) {
			data.setStatus(s);
			data.setDealer_status(s);
		}

		if (data.getDealer_type() == null || data.getDealer_type().isEmpty()) {
			data.setDealer_type("B2B");
		}

		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);

		return Repository.save(data);
	}

	public List<Dealer> getdetails() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {
			return Repository.findAll();
		}
		return Repository.findByAccountId(accountId);
	}

	public Dealer getdetailsbyId(Integer id) {
		return Repository.findById(id).get();
	}

	public void delete_by_id(Integer id) {
		Repository.deleteById(id);
	}

	public Dealer update(Dealer data, Integer id) {
		Dealer old = Repository.findById(id).get();

		if (data.getEmail() != null)
			old.setEmail(data.getEmail());
		if (data.getCategory() != null)
			old.setCategory(data.getCategory());
		if (data.getMap_with_contact_module() != null)
			old.setMap_with_contact_module(data.getMap_with_contact_module());
		if (data.getWebsite() != null)
			old.setWebsite(data.getWebsite());
		if (data.getDealer_owner() != null)
			old.setDealer_owner(data.getDealer_owner());
		if (data.getCity() != null)
			old.setCity(data.getCity());
		if (data.getMap_with_companies_module() != null)
			old.setMap_with_companies_module(data.getMap_with_companies_module());
		if (data.getDealer_name() != null)
			old.setDealer_name(data.getDealer_name());
		if (data.getGl_accouny() != null)
			old.setGl_accouny(data.getGl_accouny());
		if (data.getPhone() != null)
			old.setPhone(data.getPhone());
		if (data.getState() != null)
			old.setState(data.getState());
		if (data.getStreet() != null)
			old.setStreet(data.getStreet());
		if (data.getCountry() != null)
			old.setCountry(data.getCountry());
		if (data.getZip_code() != null)
			old.setZip_code(data.getZip_code());
		if (data.getProduct() != null)
			old.setProduct(data.getProduct());
		if (data.getCompany() != null)
			old.setCompany(data.getCompany());
		if (data.getCategory() != null)
			old.setCategory(data.getCategory());

		String newStatus = data.getStatus() != null ? data.getStatus() : data.getDealer_status();
		if (newStatus != null) {
			old.setStatus(newStatus);
			old.setDealer_status(newStatus);
		}

		if (data.getStore_type() != null)
			old.setStore_type(data.getStore_type());
		if (data.getGeo_location() != null)
			old.setGeo_location(data.getGeo_location());
		if (data.getFulfillment_capability() != null)
			old.setFulfillment_capability(data.getFulfillment_capability());
		if (data.getPos_terminal_mapping() != null)
			old.setPos_terminal_mapping(data.getPos_terminal_mapping());
		if (data.getOperating_hours() != null)
			old.setOperating_hours(data.getOperating_hours());
		if (data.getOnline_store_flag() != null)
			old.setOnline_store_flag(data.getOnline_store_flag());

		if (data.getDealer_type() != null)
			old.setDealer_type(data.getDealer_type());
		if (data.getCustomer_type() != null)
			old.setCustomer_type(data.getCustomer_type());

		if (data.getOther_business_category() != null)
			old.setOther_business_category(data.getOther_business_category());
		if (data.getBusiness_constitution() != null)
			old.setBusiness_constitution(data.getBusiness_constitution());
		if (data.getDealer_category() != null)
			old.setDealer_category(data.getDealer_category());

		if (data.getZone() != null)
			old.setZone(data.getZone());
		if (data.getCp_cluster() != null)
			old.setCp_cluster(data.getCp_cluster());

		old.setUpdatedBy(currentUserId());

		return Repository.save(old);
	}

	public Dealer saveCpFormCopy(Integer id, String storedName, String originalName) {
		Dealer old = Repository.findById(id).get();
		old.setCp_form_copy(storedName);
		old.setCp_form_copy_original(originalName);
		old.setUpdatedBy(currentUserId());
		return Repository.save(old);
	}

	public Dealer saveCpAgreementCopy(Integer id, String storedName, String originalName) {
		Dealer old = Repository.findById(id).get();
		old.setCp_agreement_copy(storedName);
		old.setCp_agreement_copy_original(originalName);
		old.setUpdatedBy(currentUserId());
		return Repository.save(old);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}