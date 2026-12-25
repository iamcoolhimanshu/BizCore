package com.codewithhimanshu.partner.controller;

import com.codewithhimanshu.partner.entity.ReferralPartner;
import com.codewithhimanshu.partner.service.PartnerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/referral-partners")
@CrossOrigin("*")
public class ReferralPartnerController {

	@Autowired
	private PartnerService service;

	@GetMapping
	public List<ReferralPartner> getAll() {
		return service.getAllReferralPartners();
	}

	@GetMapping("/{id}")
	public ReferralPartner getById(@PathVariable Long id) {
		return service.getReferralPartnerById(id);
	}

	@PostMapping
	public ReferralPartner create(@RequestBody ReferralPartner rp) {
		return service.createReferralPartner(rp);
	}

	@PutMapping("/{id}")
	public ReferralPartner update(@PathVariable Long id, @RequestBody ReferralPartner rp) {
		return service.updateReferralPartner(id, rp);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.deleteReferralPartner(id);
		return ResponseEntity.ok().build();
	}
}