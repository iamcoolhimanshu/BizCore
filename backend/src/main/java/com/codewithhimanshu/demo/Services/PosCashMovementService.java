package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.PosCashMovementRepository;
import com.codewithhimanshu.demo.Repository.PosShiftRepository;
import com.codewithhimanshu.demo.Entity.PosCashMovement;
import com.codewithhimanshu.demo.Entity.PosShift;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PosCashMovementService {

	@Autowired
	private PosCashMovementRepository repository;

	@Autowired
	private PosShiftRepository shiftRepository;

	@Autowired
	private AppUserServiceImpl appUserService;

	public PosCashMovement save(PosCashMovement data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (data.getShift_id() != null && (data.getShift_ref() == null || data.getShift_ref().isBlank())) {
			shiftRepository.findById(data.getShift_id()).ifPresent(s -> data.setShift_ref(s.getShift_ref()));
		}
		return repository.save(data);
	}

	public List<PosCashMovement> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<PosCashMovement> getByShift(Integer shiftId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountIdAndShiftId(accountId, shiftId);
	}

	public Double sumCashIn(Integer shiftId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? 0.0 : repository.sumByShiftAndType(accountId, shiftId, "CASH_IN");
	}

	public Double sumCashOut(Integer shiftId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? 0.0 : repository.sumByShiftAndType(accountId, shiftId, "CASH_OUT");
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}
}