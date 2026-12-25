package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.Voucher;
import com.codewithhimanshu.demo.Repository.VoucherRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VoucherService {

	@Autowired
	private VoucherRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	// ── CREATE ────────────────────────────────────────────────────
	public Voucher save(Voucher data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (data.getStatus() == null || data.getStatus().isBlank())
			data.setStatus("Active");
		if (data.getIssued_count() == null)
			data.setIssued_count(0);
		if (data.getRedeemed_count() == null)
			data.setRedeemed_count(0);
		return repository.save(data);
	}

	// ── READ ALL ──────────────────────────────────────────────────
	public List<Voucher> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	// ── READ BY ID ────────────────────────────────────────────────
	public Voucher getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	// ── UPDATE ────────────────────────────────────────────────────
	public Voucher update(Voucher data, Integer id) {
		Voucher old = repository.findById(id).orElse(null);
		if (old == null)
			return data;

		if (data.getVoucher_name() != null)
			old.setVoucher_name(data.getVoucher_name());
		if (data.getVoucher_code() != null)
			old.setVoucher_code(data.getVoucher_code());
		if (data.getDiscount_type() != null)
			old.setDiscount_type(data.getDiscount_type());
		if (data.getDiscount_value() != null)
			old.setDiscount_value(data.getDiscount_value());
		if (data.getEligibility_type() != null)
			old.setEligibility_type(data.getEligibility_type());
		if (data.getEligibility_value() != null)
			old.setEligibility_value(data.getEligibility_value());
		if (data.getMin_spend() != null)
			old.setMin_spend(data.getMin_spend());
		if (data.getExpiry_date() != null)
			old.setExpiry_date(data.getExpiry_date());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getIssued_count() != null)
			old.setIssued_count(data.getIssued_count());
		if (data.getRedeemed_count() != null)
			old.setRedeemed_count(data.getRedeemed_count());

		return repository.save(old);
	}

	// ── DELETE ────────────────────────────────────────────────────
	public void delete(Integer id) {
		repository.deleteById(id);
	}

	// ── REDEEM (increments redeemed_count) ────────────────────────
	public Voucher redeem(Integer id) {
		Voucher v = repository.findById(id).orElseThrow(() -> new RuntimeException("Voucher not found: " + id));
		if (!"Active".equalsIgnoreCase(v.getStatus()))
			throw new RuntimeException("Voucher is not active.");
		v.setRedeemed_count((v.getRedeemed_count() == null ? 0 : v.getRedeemed_count()) + 1);
		return repository.save(v);
	}
}