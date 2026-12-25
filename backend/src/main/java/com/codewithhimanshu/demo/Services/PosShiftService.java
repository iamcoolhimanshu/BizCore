package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.PosShiftRepository;
import com.codewithhimanshu.demo.Entity.PosShift;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PosShiftService {

	@Autowired
	private PosShiftRepository repository;

	@Autowired
	private AppUserServiceImpl appUserService;

	@Autowired(required = false)
	private PosCashMovementService cashMovementService;

	private static int shiftCounter = 1000;

	private static synchronized String genShiftRef() {
		return "SHIFT-" + (++shiftCounter);
	}

	public PosShift openShift(PosShift data) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId != null)
			data.setAccountId(accountId);
		if (data.getShift_ref() == null || data.getShift_ref().isBlank())
			data.setShift_ref(genShiftRef());
		data.setStatus("Open");
		data.setOpened_at(Instant.now().toString());
		return repository.save(data);
	}

	public PosShift closeShift(Integer id, PosShift closeData) {
		PosShift shift = repository.findById(id).orElse(null);
		if (shift == null)
			return null;

		shift.setStatus("Closed");
		shift.setClosed_at(Instant.now().toString());
		if (closeData.getClosing_cash_actual() != null)
			shift.setClosing_cash_actual(closeData.getClosing_cash_actual());
		if (closeData.getTotal_transactions() != null)
			shift.setTotal_transactions(closeData.getTotal_transactions());
		if (closeData.getTotal_sales() != null)
			shift.setTotal_sales(closeData.getTotal_sales());
		if (closeData.getTotal_returns() != null)
			shift.setTotal_returns(closeData.getTotal_returns());
		if (closeData.getCash_movements_json() != null)
			shift.setCash_movements_json(closeData.getCash_movements_json());
		if (closeData.getNotes() != null)
			shift.setNotes(closeData.getNotes());

		double sales = shift.getTotal_sales() != null ? shift.getTotal_sales() : 0;
		double returns = shift.getTotal_returns() != null ? shift.getTotal_returns() : 0;
		double opening = shift.getOpening_cash() != null ? shift.getOpening_cash() : 0;

		// Incorporate cash movements
		double cashIn = 0.0;
		double cashOut = 0.0;
		if (cashMovementService != null) {
			cashIn = cashMovementService.sumCashIn(id);
			cashOut = cashMovementService.sumCashOut(id);
		}

		double expected = opening + sales - returns + cashIn - cashOut;
		shift.setClosing_cash_expected(expected);

		double actual = shift.getClosing_cash_actual() != null ? shift.getClosing_cash_actual() : 0;
		shift.setCash_difference(actual - expected);
		shift.setNet_sales(sales - returns);

		return repository.save(shift);
	}

	public List<PosShift> getAll() {
		Long accountId = appUserService.getLoggedInUserAccountId();
		return accountId == null ? repository.findAll() : repository.findAllByAccountIdDesc(accountId);
	}

	public Optional<PosShift> getOpenShift(String terminalId) {
		Long accountId = appUserService.getLoggedInUserAccountId();
		if (accountId == null)
			return Optional.empty();
		return repository.findOpenShiftForTerminal(accountId, terminalId);
	}

	public PosShift getById(Integer id) {
		return repository.findById(id).orElse(null);
	}

	public void deleteById(Integer id) {
		repository.deleteById(id);
	}
}