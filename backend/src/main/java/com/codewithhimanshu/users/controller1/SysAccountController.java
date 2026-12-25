package com.codewithhimanshu.users.controller1;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.codewithhimanshu.session.entity.AboutWork;
import com.codewithhimanshu.users.entity.Sys_Accounts;
import com.codewithhimanshu.users.repository.AboutWorkRepo;
import com.codewithhimanshu.users.repository.SysAccountRepo;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

@RequestMapping("/token/users/sysaccount")
@RestController
public class SysAccountController {

	@Autowired
	private SysAccountRepo sysAccountRepo;

	@Autowired
	private AboutWorkRepo aboutWorkRepo;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired
	private com.codewithhimanshu.manufacturing.repository.MfgTypeRepository mfgTypeRepository;

	@PostMapping("/savesysaccount")
	public Sys_Accounts save(@RequestBody Sys_Accounts sys_Accounts) {
		validateAndNormalizeMfgType(sys_Accounts);
		if (sys_Accounts.getCreatedByAccountId() == null) {
			Long callerAccountId = appUserService.getLoggedInUserAccountId();

			sys_Accounts.setCreatedByAccountId(callerAccountId != null ? callerAccountId : -1L);
		}
		Sys_Accounts save = sysAccountRepo.save(sys_Accounts);
		return save;
	}

	@PutMapping("/sysaccount/{id}")
	public Sys_Accounts update(@PathVariable Long id, @RequestBody Sys_Accounts sys_Accounts) {
		validateAndNormalizeMfgType(sys_Accounts);
		Sys_Accounts existing = sysAccountRepo.findById(id).orElse(null);
		if (existing != null) {
			if (sys_Accounts.getCompanyName() != null) existing.setCompanyName(sys_Accounts.getCompanyName());
			if (sys_Accounts.getEmail() != null) existing.setEmail(sys_Accounts.getEmail());
			if (sys_Accounts.getMobile() != null) existing.setMobile(sys_Accounts.getMobile());
			if (sys_Accounts.getWorkspace() != null) existing.setWorkspace(sys_Accounts.getWorkspace());
			if (sys_Accounts.getLocation() != null) existing.setLocation(sys_Accounts.getLocation());
			if (sys_Accounts.getGstNumber() != null) existing.setGstNumber(sys_Accounts.getGstNumber());
			if (sys_Accounts.getOrg_type() != null) existing.setOrg_type(sys_Accounts.getOrg_type());
			if (sys_Accounts.getMfgType() != null) existing.setMfgType(sys_Accounts.getMfgType());
			if (sys_Accounts.getMfgTypeId() != null) existing.setMfgTypeId(sys_Accounts.getMfgTypeId());
			return sysAccountRepo.save(existing);
		}
		sys_Accounts.setAccount_id(id);
		return sysAccountRepo.save(sys_Accounts);
	}

	private void validateAndNormalizeMfgType(Sys_Accounts sys_Accounts) {
		if (sys_Accounts == null) return;

		// 1. If mfgTypeId is provided, resolve from master
		if (sys_Accounts.getMfgTypeId() != null) {
			mfgTypeRepository.findById(sys_Accounts.getMfgTypeId()).ifPresent(mfg -> {
				sys_Accounts.setMfgType(mfg.getMfgTypeName());
			});
			return;
		}

		// 2. If mfgType string is provided, try resolving from master by code or name
		String mfgType = sys_Accounts.getMfgType();
		if (mfgType != null && !mfgType.trim().isEmpty()) {
			String trimmed = mfgType.trim();
			java.util.Optional<com.codewithhimanshu.manufacturing.entity.MfgType> matched =
					mfgTypeRepository.findByMfgTypeCodeIgnoreCase(trimmed)
							.or(() -> mfgTypeRepository.findByMfgTypeNameIgnoreCase(trimmed));

			if (matched.isPresent()) {
				com.codewithhimanshu.manufacturing.entity.MfgType mfg = matched.get();
				sys_Accounts.setMfgTypeId(mfg.getId());
				sys_Accounts.setMfgType(mfg.getMfgTypeName());
			} else {
				// Keep raw value for legacy tolerance if needed, formatted cleanly
				sys_Accounts.setMfgType(trimmed);
			}
		}
	}

	@PostMapping("/addaccountcusto")
	public AboutWork addaccountcusto(@RequestBody AboutWork aWork) {
		AboutWork work = new AboutWork();
		work.setCompanyname(aWork.getCompanyname());
		work.setEmail(aWork.getEmail());
		work.setManaging_work(aWork.getManaging_work());
		work.setMobile(aWork.getMobile());
		work.setName(aWork.getName());
		work.setPancard(aWork.getPancard());
		work.setPassword(aWork.getPassword());
		work.setWorking(aWork.getWorking());

		AboutWork save = aboutWorkRepo.save(work);
		return save;
	}

	@GetMapping("/sysaccount")
	public List<Sys_Accounts> getall() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null) {

			return sysAccountRepo.findAll();
		}
		Sys_Accounts own = sysAccountRepo.findById(accountId).orElse(null);
		List<Sys_Accounts> result = new java.util.ArrayList<>();
		if (own != null)
			result.add(own);
		return result;
	}

	@DeleteMapping("/deleteaccount")
	public void deleteaccount() {
		aboutWorkRepo.deleteAll();
	}

	@DeleteMapping("/{id}")
	public void deleteById(@PathVariable Long id) {
		sysAccountRepo.deleteById(id);
	}

}