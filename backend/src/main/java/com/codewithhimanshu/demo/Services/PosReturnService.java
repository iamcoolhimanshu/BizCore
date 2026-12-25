package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.PosReturnRepository;
import com.codewithhimanshu.demo.Entity.PosReturn;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.time.Instant;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PosReturnService {

	@Autowired
	private PosReturnRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired(required = false)
	private PosInventoryTransactionService inventoryService;

	private static int retCounter = 1000;

	private static synchronized String genRetRef() {
		return "RET-" + (++retCounter);
	}

	public PosReturn save(PosReturn data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (data.getReturn_ref() == null || data.getReturn_ref().isBlank())
			data.setReturn_ref(genRetRef());
		if (data.getStatus() == null || data.getStatus().isBlank())
			data.setStatus("Completed");
		if (data.getProcessed_at() == null)
			data.setProcessed_at(Instant.now().toString());

		PosReturn saved = repository.save(data);

		if ("Completed".equals(saved.getStatus()) && inventoryService != null
				&& saved.getReturned_items_json() != null) {
			try {
				inventoryService.restockForReturn(saved.getReturned_items_json(), saved.getReturn_ref(), saved.getId(),
						saved.getCashier_name(), null);
			} catch (Exception ignored) {
			}
		}

		// For Exchange: deduct the exchange items from stock
		if ("Exchange".equals(saved.getReturn_type()) && inventoryService != null
				&& saved.getExchange_items_json() != null) {
			try {
				inventoryService.deductStockForSale(saved.getExchange_items_json(), saved.getReturn_ref() + "-EX",
						saved.getId(), saved.getCashier_name(), null);
			} catch (Exception ignored) {
			}
		}

		return saved;
	}

	public List<PosReturn> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public List<PosReturn> getByStatus(String status) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountIdAndStatus(accountId, status);
	}

	public List<PosReturn> getByOriginalBill(String billRef) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByOriginalBillRef(accountId, billRef);
	}

	public PosReturn getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public Double getTotalRefunds() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? 0.0 : repository.sumRefundsByAccountId(accountId);
	}

	public PosReturn update(PosReturn data, Integer id) {
		PosReturn old = repository.findById(id).orElse(null);
		if (old == null)
			return data;
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getNotes() != null)
			old.setNotes(data.getNotes());
		if (data.getRefund_amount() != null)
			old.setRefund_amount(data.getRefund_amount());
		if (data.getRefund_mode() != null)
			old.setRefund_mode(data.getRefund_mode());
		if (data.getExchange_items_json() != null)
			old.setExchange_items_json(data.getExchange_items_json());
		if (data.getExchange_difference() != null)
			old.setExchange_difference(data.getExchange_difference());
		return repository.save(old);
	}
}