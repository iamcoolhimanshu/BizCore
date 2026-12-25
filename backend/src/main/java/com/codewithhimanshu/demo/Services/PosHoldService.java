package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.HeldSale;
import com.codewithhimanshu.demo.Repository.HeldSaleRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class PosHoldService {

	@Autowired
	private HeldSaleRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	private static int holdCounter = 100;

	private static synchronized String genHoldRef() {
		return "HOLD-" + (++holdCounter);
	}

	/** Save a new held sale (PUT cart on hold) */
	public HeldSale hold(HeldSale data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (data.getHold_ref() == null || data.getHold_ref().isBlank())
			data.setHold_ref(genHoldRef());
		data.setStatus("Held");
		data.setHeld_at(Instant.now().toString());
		return repository.save(data);
	}

	/**
	 * Resume a held sale — marks it as Resumed so it disappears from the hold list
	 */
	public HeldSale resume(Integer id) {
		HeldSale held = repository.findById(id).orElseThrow(() -> new RuntimeException("Held sale not found: " + id));
		held.setStatus("Resumed");
		return repository.save(held);
	}

	/** All held (status = Held) sales for current account */
	public List<HeldSale> getActive() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return repository.findAll();
		return repository.findByAccountIdAndStatus(accountId, "Held");
	}

	/** Count of currently held sales */
	public long getHeldCount() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return 0L;
		return repository.countHeldByAccountId(accountId);
	}

	/** All held sales (any status) for current account */
	public List<HeldSale> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	/** Delete a held sale permanently */
	public void deleteById(Integer id) {
		repository.deleteById(id);
	}
}