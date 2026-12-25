package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.HeldSaleRepository;
import com.codewithhimanshu.demo.Entity.HeldSale;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.time.Instant;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class HeldSaleService {

	@Autowired
	private HeldSaleRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	private static int holdCounter = 100;

	private static String genHoldRef() {
		return "HOLD-" + (++holdCounter);
	}

	public HeldSale holdSale(HeldSale data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (data.getHold_ref() == null || data.getHold_ref().isBlank())
			data.setHold_ref(genHoldRef());
		data.setStatus("Held");
		data.setHeld_at(Instant.now().toString());
		return repository.save(data);
	}

	public List<HeldSale> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<HeldSale> getHeldSales() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountIdAndStatus(accountId, "Held");
	}

	public HeldSale getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public HeldSale resumeSale(Integer id) {
		HeldSale held = repository.findById(id).orElse(null);
		if (held != null) {
			held.setStatus("Resumed");
			repository.save(held);
		}
		return held;
	}

	public void deleteSale(Integer id) {
		repository.deleteById(id);
	}

	public Long countHeld() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? 0L : repository.countHeldByAccountId(accountId);
	}
}