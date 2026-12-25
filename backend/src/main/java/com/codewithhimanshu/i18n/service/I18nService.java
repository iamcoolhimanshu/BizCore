package com.codewithhimanshu.i18n.service;

import com.codewithhimanshu.currency.entity.ExchangeRate;
import com.codewithhimanshu.currency.repository.ExchangeRateRepository;
import com.codewithhimanshu.i18n.entity.ExchangeRateSchedulerConfig;
import com.codewithhimanshu.i18n.entity.LocaleConfig;
import com.codewithhimanshu.i18n.repository.ExchangeRateSchedulerConfigRepository;
import com.codewithhimanshu.i18n.repository.LocaleConfigRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class I18nService {

	private static final Logger log = LoggerFactory.getLogger(I18nService.class);

	@Autowired
	private LocaleConfigRepository localeRepo;
	@Autowired
	private ExchangeRateSchedulerConfigRepository schedulerRepo;
	@Autowired
	private ExchangeRateRepository exchangeRateRepo;
	@Autowired
	private AppUserServiceImpl appUserService;

	private Long accountId() {
		return appUserService.getLoggedInUserAccountId();
	}

	public List<LocaleConfig> getAllLocales() {
		Long acc = accountId();
		return acc == null ? localeRepo.findAll() : localeRepo.findByAccountId(acc);
	}

	public List<LocaleConfig> getActiveLocales() {
		Long acc = accountId();
		return acc == null ? localeRepo.findAll() : localeRepo.findByAccountIdAndIsActive(acc, true);
	}

	public LocaleConfig getLocaleById(Long id) {
		return localeRepo.findById(id).orElseThrow(() -> new RuntimeException("Locale not found: " + id));
	}

	@Transactional
	public LocaleConfig createLocale(LocaleConfig locale) {
		Long acc = accountId();
		if (acc != null)
			locale.setAccountId(acc);

		if (localeRepo.existsByLocaleCodeAndAccountId(locale.getLocaleCode(), acc)) {
			throw new RuntimeException("Locale code '" + locale.getLocaleCode() + "' already exists");
		}

		if (Boolean.TRUE.equals(locale.getIsDefault())) {
			clearDefaultFlag(acc);
		}

		return localeRepo.save(locale);
	}

	@Transactional
	public LocaleConfig updateLocale(Long id, LocaleConfig updated) {
		LocaleConfig existing = getLocaleById(id);
		Long acc = accountId();

		if (Boolean.TRUE.equals(updated.getIsDefault()) && !Boolean.TRUE.equals(existing.getIsDefault())) {
			clearDefaultFlag(acc);
		}

		existing.setLanguageName(updated.getLanguageName());
		existing.setNativeName(updated.getNativeName());
		existing.setCurrencyCode(updated.getCurrencyCode());
		existing.setTimezone(updated.getTimezone());
		existing.setDateFormat(updated.getDateFormat());
		existing.setTimeFormat(updated.getTimeFormat());
		existing.setDecimalSeparator(updated.getDecimalSeparator());
		existing.setThousandsSeparator(updated.getThousandsSeparator());
		existing.setIsRtl(updated.getIsRtl());
		existing.setIsDefault(updated.getIsDefault());
		existing.setIsActive(updated.getIsActive());

		return localeRepo.save(existing);
	}

	public void deleteLocale(Long id) {
		localeRepo.deleteById(id);
	}

	private void clearDefaultFlag(Long accountId) {
		if (accountId == null)
			return;
		localeRepo.findByIsDefaultTrueAndAccountId(accountId).ifPresent(l -> {
			l.setIsDefault(false);
			localeRepo.save(l);
		});
	}

	public List<ExchangeRateSchedulerConfig> getAllSchedulerConfigs() {
		Long acc = accountId();
		return acc == null ? schedulerRepo.findAll() : schedulerRepo.findByAccountIdOrderByPriorityAsc(acc);
	}

	@Transactional
	public ExchangeRateSchedulerConfig saveSchedulerConfig(ExchangeRateSchedulerConfig config) {
		Long acc = accountId();
		if (acc != null)
			config.setAccountId(acc);
		return schedulerRepo.save(config);
	}

	@Transactional
	public ExchangeRateSchedulerConfig updateSchedulerConfig(Long id, ExchangeRateSchedulerConfig updated) {
		ExchangeRateSchedulerConfig existing = schedulerRepo.findById(id)
				.orElseThrow(() -> new RuntimeException("Scheduler config not found: " + id));
		existing.setPriority(updated.getPriority());
		existing.setProviderName(updated.getProviderName());
		existing.setApiUrl(updated.getApiUrl());
		existing.setApiKey(updated.getApiKey());
		existing.setCronExpression(updated.getCronExpression());
		existing.setIsActive(updated.getIsActive());
		return schedulerRepo.save(existing);
	}

	public void deleteSchedulerConfig(Long id) {
		schedulerRepo.deleteById(id);
	}

	@Scheduled(cron = "0 0 6 * * *")
	public void fetchDailyExchangeRates() {
		log.info("Daily exchange rate fetch started at {}", LocalDateTime.now());

		List<ExchangeRateSchedulerConfig> configs = schedulerRepo.findAll();

		for (ExchangeRateSchedulerConfig config : configs) {
			if (!Boolean.TRUE.equals(config.getIsActive()))
				continue;
			try {
				fetchRatesFromProvider(config);
				config.setLastFetchedAt(LocalDateTime.now());
				config.setLastStatus("SUCCESS");
				config.setLastError(null);
				schedulerRepo.save(config);
				log.info("Exchange rates fetched successfully from {}", config.getProviderName());
				break;
			} catch (Exception e) {
				config.setLastStatus("FAILED");
				config.setLastError(e.getMessage());
				config.setLastFetchedAt(LocalDateTime.now());
				schedulerRepo.save(config);
				log.warn("Failed to fetch rates from {}: {}", config.getProviderName(), e.getMessage());

			}
		}
	}

	@Transactional
	public Map<String, Object> triggerManualFetch() {
		try {
			fetchDailyExchangeRates();
			return Map.of("status", "SUCCESS", "message", "Exchange rates fetched successfully", "timestamp",
					LocalDateTime.now().toString());
		} catch (Exception e) {
			return Map.of("status", "FAILED", "message", e.getMessage(), "timestamp", LocalDateTime.now().toString());
		}
	}

	@SuppressWarnings("unchecked")
	private void fetchRatesFromProvider(ExchangeRateSchedulerConfig config) {
		RestTemplate restTemplate = new RestTemplate();
		String url = buildApiUrl(config);
		Map<String, Object> response = restTemplate.getForObject(url, Map.class);

		if (response == null)
			throw new RuntimeException("Empty response from " + config.getProviderName());

		Map<String, Object> rates = extractRates(config.getProviderName(), response);
		if (rates == null || rates.isEmpty())
			throw new RuntimeException("No rates in response from " + config.getProviderName());

		String baseCurrency = extractBase(config.getProviderName(), response);
		LocalDate today = LocalDate.now();
		Long acc = config.getAccountId();

		rates.forEach((toCurrency, rateVal) -> {
			if (toCurrency == null || toCurrency.length() != 3)
				return;
			try {
				BigDecimal rate = new BigDecimal(rateVal.toString());
				ExchangeRate er = new ExchangeRate();
				er.setFromCurrency(baseCurrency);
				er.setToCurrency(toCurrency);
				er.setRate(rate);
				er.setSource("API");
				er.setEffectiveDate(today);
				er.setAccountId(acc);
				exchangeRateRepo.save(er);
			} catch (Exception e) {
				log.debug("Skipped rate for {}: {}", toCurrency, e.getMessage());
			}
		});
	}

	private String buildApiUrl(ExchangeRateSchedulerConfig config) {
		String base = config.getApiUrl() != null ? config.getApiUrl() : "";
		String key = config.getApiKey() != null ? config.getApiKey() : "";

		switch (config.getProviderName()) {
		case "ExchangeRate-API":
			return base + "/" + key + "/latest/USD";
		case "Fixer API":
			return base + "?access_key=" + key + "&base=USD";
		case "Open Exchange Rates":
			return base + "/latest.json?app_id=" + key;
		default:
			return base + "?key=" + key;
		}
	}

	@SuppressWarnings("unchecked")
	private Map<String, Object> extractRates(String provider, Map<String, Object> response) {
		switch (provider) {
		case "ExchangeRate-API":
			return (Map<String, Object>) response.get("conversion_rates");
		case "Fixer API":
			return (Map<String, Object>) response.get("rates");
		case "Open Exchange Rates":
			return (Map<String, Object>) response.get("rates");
		default:
			return (Map<String, Object>) response.get("rates");
		}
	}

	private String extractBase(String provider, Map<String, Object> response) {
		Object base = response.get("base");
		return base != null ? base.toString() : "USD";
	}
}
