package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.OrgSetupRepository;
import com.codewithhimanshu.demo.Entity.OrgSetup;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class OrgSetupService {

	@Autowired
	private OrgSetupRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public OrgSetup savedata(OrgSetup data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		return repository.save(data);
	}

	public List<OrgSetup> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public OrgSetup getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public OrgSetup update(OrgSetup data, Integer id) {
		OrgSetup old = repository.findById(id).orElse(null);
		if (old == null)
			return data;

		if (data.getCrm_mode() != null)
			old.setCrm_mode(data.getCrm_mode());

		if (data.getEnable_pos() != null)
			old.setEnable_pos(data.getEnable_pos());
		if (data.getEnable_loyalty() != null)
			old.setEnable_loyalty(data.getEnable_loyalty());
		if (data.getEnable_household() != null)
			old.setEnable_household(data.getEnable_household());
		if (data.getEnable_webshop() != null)
			old.setEnable_webshop(data.getEnable_webshop());
		if (data.getEnable_abm() != null)
			old.setEnable_abm(data.getEnable_abm());
		if (data.getEnable_price_lists() != null)
			old.setEnable_price_lists(data.getEnable_price_lists());

		if (data.getEnable_campaigns() != null)
			old.setEnable_campaigns(data.getEnable_campaigns());
		if (data.getEnable_inventory() != null)
			old.setEnable_inventory(data.getEnable_inventory());
		if (data.getEnable_sfa() != null)
			old.setEnable_sfa(data.getEnable_sfa());
		if (data.getEnable_cart() != null)
			old.setEnable_cart(data.getEnable_cart());

		return repository.save(old);
	}

	public String getApprovalConfigJson(Long orgId) {
		Long accountId = orgId != null ? orgId : appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return null;

		List<OrgSetup> rows = repository.findByAccountId(accountId);
		if (rows.isEmpty())
			return null;
		return rows.get(0).getApprovalConfigJson();
	}

	public OrgSetup saveApprovalConfigJson(Long orgId, String json) {
		Long accountId = orgId != null ? orgId : appUserService.getLoggedInUserAccountId();

		List<OrgSetup> rows = accountId == null ? repository.findAll() : repository.findByAccountId(accountId);

		OrgSetup target;
		if (rows.isEmpty()) {
			target = new OrgSetup();
			if (accountId != null)
				target.setAccountId(accountId);
		} else {
			target = rows.get(0);
		}
		target.setApprovalConfigJson(json);
		return repository.save(target);
	}

	public boolean isModuleApprovalRequired(Long accountId, String moduleKey) {
		try {
			String json = getApprovalConfigJson(accountId);
			if (json == null || json.isBlank())
				return true;
			com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper()
					.readTree(json);
			com.fasterxml.jackson.databind.JsonNode mod = root.get(moduleKey);
			if (mod == null)
				return true;

			com.fasterxml.jackson.databind.JsonNode approvalTypeNode = mod.get("approvalType");
			if (approvalTypeNode != null && "not_applicable".equalsIgnoreCase(approvalTypeNode.asText(""))) {
				return false;
			}
			com.fasterxml.jackson.databind.JsonNode flag = mod.get("requireApproval");
			if (flag != null && !flag.isNull()) {
				return flag.asBoolean(true);
			}
			return true;
		} catch (Exception e) {
			return true;
		}
	}

	public String getModuleApprovalType(Long accountId, String moduleKey) {
		try {
			String json = getApprovalConfigJson(accountId);
			if (json == null || json.isBlank())
				return "level";
			com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper()
					.readTree(json);
			com.fasterxml.jackson.databind.JsonNode mod = root.get(moduleKey);
			if (mod == null || mod.get("approvalType") == null)
				return "level";
			return mod.get("approvalType").asText("level");
		} catch (Exception e) {
			return "level";
		}
	}

	public String getModuleApprovalLevel(Long accountId, String moduleKey) {
		try {
			String json = getApprovalConfigJson(accountId);
			if (json == null || json.isBlank())
				return "level1";
			com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper()
					.readTree(json);
			com.fasterxml.jackson.databind.JsonNode mod = root.get(moduleKey);
			if (mod == null || mod.get("approvalLevel") == null)
				return "level1";
			return mod.get("approvalLevel").asText("level1");
		} catch (Exception e) {
			return "level1";
		}
	}

	public String getModuleSequenceCode(Long accountId, String moduleKey) {
		try {
			String json = getApprovalConfigJson(accountId);
			if (json == null || json.isBlank())
				return null;
			com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper()
					.readTree(json);
			com.fasterxml.jackson.databind.JsonNode mod = root.get(moduleKey);
			if (mod == null || mod.get("sequenceCode") == null)
				return null;
			String code = mod.get("sequenceCode").asText(null);
			return (code == null || code.isBlank()) ? null : code;
		} catch (Exception e) {
			return null;
		}
	}

	public boolean isInventoryApprovalRequired(Long accountId) {
		return isModuleApprovalRequired(accountId, "inventory");
	}

	public String getInventoryApprovalType(Long accountId) {
		return getModuleApprovalType(accountId, "inventory");
	}
}