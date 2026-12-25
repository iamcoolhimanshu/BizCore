package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.deals.entity.DealInvoice;
import com.codewithhimanshu.deals.repository.DealInvoiceRepository;
import com.codewithhimanshu.demo.Repository.ReturnRepository;
import com.codewithhimanshu.demo.Entity.Return;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ReturnService {

	@Autowired
	private ReturnRepository repository;
	@Autowired
	private AppUserServiceImpl appUserService;
	@Autowired
	private com.codewithhimanshu.DocumentSequence.service.DocumentSequence_Service documentSequenceService;

	@Autowired
	private DealInvoiceRepository dealInvoiceRepository;

	private void enrichCurrency(Return data) {
		boolean hasCurrency = data.getCurrency_code() != null && !data.getCurrency_code().isBlank();

		if (!hasCurrency) {

			if (data.getInvoice_id() != null) {
				DealInvoice inv = dealInvoiceRepository.findById(data.getInvoice_id()).orElse(null);
				if (inv != null && inv.getCurrencyCode() != null && !inv.getCurrencyCode().isBlank()) {
					data.setCurrency_code(inv.getCurrencyCode());
					data.setExchange_rate(inv.getExchangeRate() != null ? inv.getExchangeRate() : 1.0);
					data.setCurrency_source("INVOICE");
					hasCurrency = true;
				}
			}
		} else {
			data.setCurrency_source("OVERRIDE");
		}

		if (!hasCurrency || data.getCurrency_code() == null || data.getCurrency_code().isBlank()) {
			data.setCurrency_code("INR");
			data.setCurrency_source("DEFAULT");
		}
		if (data.getExchange_rate() == null || data.getExchange_rate() == 0.0) {
			data.setExchange_rate(1.0);
		}

		if (data.getAmount() != null && data.getExchange_rate() != null) {
			data.setBase_amount(data.getAmount() * data.getExchange_rate());
		}
	}

	public Return savedata(Return data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);

		Long userId = currentUserId();
		if (data.getId() == null) {
			data.setCreatedBy(userId);
		}
		data.setUpdatedBy(userId);

		if (data.getId() == null && (data.getSequenceNo() == null || data.getSequenceNo().isBlank())) {
			try {
				data.setSequenceNo(documentSequenceService.generateNext("RETURN_B2C"));
			} catch (Exception ignored) {
			}
		}

		enrichCurrency(data);

		return repository.save(data);
	}

	public List<Return> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
	}

	public Return getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}

	public Return update(Return data, Integer id) {
		Return old = repository.findById(id).orElse(null);
		if (old == null)
			return data;

		if (data.getReturn_ref() != null)
			old.setReturn_ref(data.getReturn_ref());
		if (data.getCustomer_name() != null)
			old.setCustomer_name(data.getCustomer_name());
		if (data.getContact_id() != null)
			old.setContact_id(data.getContact_id());
		if (data.getBill_ref() != null)
			old.setBill_ref(data.getBill_ref());
		if (data.getReturn_type() != null)
			old.setReturn_type(data.getReturn_type());
		if (data.getReason() != null)
			old.setReason(data.getReason());
		if (data.getRefund_mode() != null)
			old.setRefund_mode(data.getRefund_mode());
		if (data.getStatus() != null)
			old.setStatus(data.getStatus());
		if (data.getSla_due() != null)
			old.setSla_due(data.getSla_due());
		if (data.getAmount() != null)
			old.setAmount(data.getAmount());
		if (data.getAgent_notes() != null)
			old.setAgent_notes(data.getAgent_notes());

		if (data.getLead_id() != null)
			old.setLead_id(data.getLead_id());
		if (data.getDeal_id() != null)
			old.setDeal_id(data.getDeal_id());
		if (data.getInvoice_id() != null)
			old.setInvoice_id(data.getInvoice_id());
		if (data.getSales_order_id() != null)
			old.setSales_order_id(data.getSales_order_id());

		if (data.getCurrency_code() != null && !data.getCurrency_code().isBlank()) {
			old.setCurrency_code(data.getCurrency_code());
			old.setCurrency_source("OVERRIDE");
		}
		if (data.getExchange_rate() != null && data.getExchange_rate() > 0)
			old.setExchange_rate(data.getExchange_rate());
		if (old.getAmount() != null && old.getExchange_rate() != null)
			old.setBase_amount(old.getAmount() * old.getExchange_rate());

		old.setUpdatedBy(currentUserId());

		return repository.save(old);
	}

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}
}