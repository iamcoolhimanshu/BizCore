package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.PublicFormKey;
import com.codewithhimanshu.leadscraping.repository.PublicFormKeyRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;

@Service
public class PublicFormKeyService {

	@Autowired
	private PublicFormKeyRepository repo;

	@Autowired
	private AppUserServiceImpl appUserService;

	private static final SecureRandom RANDOM = new SecureRandom();

	private Long orgId() {
		try {
			return appUserService.getLoggedInUserAccountId();
		} catch (Exception e) {
			return null;
		}
	}

	private String generateKey() {
		byte[] bytes = new byte[32];
		RANDOM.nextBytes(bytes);
		return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
	}

	public List<PublicFormKey> getAllForCurrentOrg() {
		Long org = orgId();
		return org != null ? repo.findByOrgIdOrderByCreatedAtDesc(org) : repo.findAll();
	}

	public PublicFormKey getById(Long id) {
		return repo.findById(id).orElseThrow(() -> new RuntimeException("Public form key not found: " + id));
	}

	public PublicFormKey create(String label, String allowedOrigins, String leadSourceCode) {
		Long org = orgId();
		if (org == null) {
			throw new RuntimeException("Cannot issue a public form key without a resolvable org/tenant context.");
		}
		PublicFormKey key = new PublicFormKey();
		String token;
		do {
			token = generateKey();
		} while (repo.existsByFormKey(token));

		key.setFormKey(token);
		key.setOrgId(org);
		key.setLabel(label);
		key.setAllowedOrigins(allowedOrigins);
		key.setLeadSourceCode(leadSourceCode);
		key.setActive(true);
		try {
			key.setCreatedBy(appUserService.getLoggedInUserEmail());
		} catch (Exception ignored) {
		}
		return repo.save(key);
	}

	public PublicFormKey revoke(Long id) {
		PublicFormKey key = getById(id);
		key.setActive(false);
		return repo.save(key);
	}

	public PublicFormKey reactivate(Long id) {
		PublicFormKey key = getById(id);
		key.setActive(true);
		return repo.save(key);
	}

	public PublicFormKey resolve(String formKey) {
		if (formKey == null || formKey.isBlank()) {
			return null;
		}
		return repo.findByFormKeyAndActiveTrue(formKey).orElse(null);
	}

	public boolean originAllowed(PublicFormKey key, String originHeader) {
		if (key.getAllowedOrigins() == null || key.getAllowedOrigins().isBlank()) {
			return true;
		}
		if (originHeader == null || originHeader.isBlank()) {
			return false;
		}
		for (String allowed : key.getAllowedOrigins().split(",")) {
			if (allowed.trim().equalsIgnoreCase(originHeader.trim())) {
				return true;
			}
		}
		return false;
	}
}