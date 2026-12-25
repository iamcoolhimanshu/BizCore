package com.codewithhimanshu.partner.controller;

import com.codewithhimanshu.partner.entity.ChannelPartner;
import com.codewithhimanshu.partner.service.PartnerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/channel-partners")
@CrossOrigin("*")
public class ChannelPartnerController {

	@Autowired
	private PartnerService service;

	@GetMapping
	public List<ChannelPartner> getAll() {
		return service.getAllChannelPartners();
	}

	@GetMapping("/{id}")
	public ChannelPartner getById(@PathVariable Long id) {
		return service.getChannelPartnerById(id);
	}

	@PostMapping
	public ChannelPartner create(@RequestBody ChannelPartner cp) {
		return service.createChannelPartner(cp);
	}

	@PutMapping("/{id}")
	public ChannelPartner update(@PathVariable Long id, @RequestBody ChannelPartner cp) {
		return service.updateChannelPartner(id, cp);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.deleteChannelPartner(id);
		return ResponseEntity.ok().build();
	}
}