package com.codewithhimanshu.currency.service;

import com.codewithhimanshu.currency.entity.CurrencyAuditLog;
import com.codewithhimanshu.currency.entity.CurrencyMaster;
import com.codewithhimanshu.currency.entity.ExchangeRate;
import com.codewithhimanshu.currency.repository.CurrencyAuditLogRepository;
import com.codewithhimanshu.currency.repository.CurrencyMasterRepository;
import com.codewithhimanshu.currency.repository.ExchangeRateRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class CurrencyService {

    @Autowired private CurrencyMasterRepository currencyRepo;
    @Autowired private ExchangeRateRepository rateRepo;
    @Autowired private CurrencyAuditLogRepository auditRepo;
    @Autowired private AppUserServiceImpl appUserService;

    // ── HELPERS ──────────────────────────────────────────────────────────────

    private Long accountId() {
        return appUserService.getLoggedInUserAccountId();
    }

    // ── CURRENCY MASTER ──────────────────────────────────────────────────────

    public List<CurrencyMaster> getAllCurrencies() {
        Long acc = accountId();
        return acc == null ? currencyRepo.findAll() : currencyRepo.findByAccountId(acc);
    }

    public List<CurrencyMaster> getActiveCurrencies() {
        Long acc = accountId();
        return acc == null ? currencyRepo.findAll() : currencyRepo.findByAccountIdAndIsActive(acc, true);
    }

    public CurrencyMaster getCurrencyById(Long id) {
        return currencyRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Currency not found: " + id));
    }

    @Transactional
    public CurrencyMaster createCurrency(CurrencyMaster c) {
        Long acc = accountId();
        if (acc != null) c.setAccountId(acc);

        if (c.getCode() == null || c.getCode().trim().isEmpty()) {
            throw new RuntimeException("ISO Currency Code is required");
        }
        c.setCode(c.getCode().trim().toUpperCase());

        if (currencyRepo.existsByCodeIgnoreCaseAndAccountId(c.getCode(), acc)) {
            throw new RuntimeException("Currency code '" + c.getCode() + "' already exists");
        }

        // Only one base currency allowed
        if (Boolean.TRUE.equals(c.getIsBaseCurrency())) {
            c.setIsActive(true);
            clearBaseCurrencyFlag(acc);
        }

        CurrencyMaster saved = currencyRepo.save(c);
        logAuditRecord("CREATE", "CURRENCY_MASTER", saved.getId(), null, formatCurrencyMaster(saved), null, saved.getCode(), null, null, "SYSTEM", getCurrentUserName());
        return saved;
    }

    @Transactional
    public CurrencyMaster updateCurrency(Long id, CurrencyMaster updated) {
        CurrencyMaster existing = getCurrencyById(id);
        Long acc = accountId();

        if (updated.getCode() != null && !updated.getCode().trim().isEmpty()) {
            updated.setCode(updated.getCode().trim().toUpperCase());
            if (currencyRepo.existsByCodeIgnoreCaseAndAccountIdAndIdNot(updated.getCode(), acc, id)) {
                throw new RuntimeException("Currency code '" + updated.getCode() + "' already exists");
            }
            existing.setCode(updated.getCode());
        }

        boolean wasBase = Boolean.TRUE.equals(existing.getIsBaseCurrency());
        boolean isNowBase = Boolean.TRUE.equals(updated.getIsBaseCurrency());

        if (isNowBase) {
            updated.setIsActive(true);
            if (!wasBase) {
                clearBaseCurrencyFlag(acc);
            }
        }

        String oldVal = formatCurrencyMaster(existing);

        existing.setName(updated.getName());
        existing.setSymbol(updated.getSymbol());
        existing.setDecimalPrecision(updated.getDecimalPrecision());
        existing.setNumericCode(updated.getNumericCode());
        existing.setSymbolPosition(updated.getSymbolPosition());
        existing.setRoundingRule(updated.getRoundingRule());
        existing.setIsBaseCurrency(updated.getIsBaseCurrency());
        existing.setIsActive(updated.getIsActive());

        CurrencyMaster saved = currencyRepo.save(existing);
        String action = (!wasBase && isNowBase) ? "BASE_CURRENCY_CHANGE" : "UPDATE";
        logAuditRecord(action, "CURRENCY_MASTER", saved.getId(), oldVal, formatCurrencyMaster(saved), null, saved.getCode(), null, null, "SYSTEM", getCurrentUserName());
        return saved;
    }

    @Transactional
    public void deleteCurrency(Long id) {
        CurrencyMaster existing = getCurrencyById(id);
        if (Boolean.TRUE.equals(existing.getIsBaseCurrency())) {
            throw new RuntimeException("Cannot delete the active Base Currency");
        }
        String oldVal = formatCurrencyMaster(existing);
        currencyRepo.deleteById(id);
        logAuditRecord("DELETE", "CURRENCY_MASTER", id, oldVal, null, existing.getCode(), null, null, null, "SYSTEM", getCurrentUserName());
    }

    /** Get the base currency code for the current account. Falls back to INR. */
    public String getBaseCurrencyCode() {
        Long acc = accountId();
        if (acc == null) return "INR";
        return currencyRepo.findByIsBaseCurrencyTrueAndAccountId(acc)
            .map(CurrencyMaster::getCode)
            .orElse("INR");
    }

    private void clearBaseCurrencyFlag(Long accountId) {
        currencyRepo.findByIsBaseCurrencyTrueAndAccountId(accountId).ifPresent(c -> {
            c.setIsBaseCurrency(false);
            currencyRepo.save(c);
        });
    }

    // ── EXCHANGE RATES ───────────────────────────────────────────────────────

    public List<ExchangeRate> getAllRates() {
        Long acc = accountId();
        return acc == null ? rateRepo.findAll() : rateRepo.findByAccountId(acc);
    }

    public ExchangeRate getRateById(Long id) {
        return rateRepo.findById(id)
            .orElseThrow(() -> new RuntimeException("Rate not found: " + id));
    }

    @Transactional
    public ExchangeRate createRate(ExchangeRate rate) {
        Long acc = accountId();
        if (acc != null) rate.setAccountId(acc);

        if (rate.getFromCurrency() != null) rate.setFromCurrency(rate.getFromCurrency().trim().toUpperCase());
        if (rate.getToCurrency() != null) rate.setToCurrency(rate.getToCurrency().trim().toUpperCase());

        if (rate.getFromCurrency() != null && rate.getFromCurrency().equalsIgnoreCase(rate.getToCurrency())) {
            throw new RuntimeException("From and To currency cannot be the same");
        }

        if (rate.getEffectiveFrom() == null) {
            rate.setEffectiveFrom(rate.getEffectiveDate() != null ? rate.getEffectiveDate() : LocalDate.now());
        }
        if (rate.getEffectiveDate() == null) {
            rate.setEffectiveDate(rate.getEffectiveFrom());
        }
        if (rate.getSource() == null) rate.setSource("MANUAL");
        if (rate.getRateType() == null) rate.setRateType("MANUAL");
        if (rate.getStatus() == null) rate.setStatus("ACTIVE");

        // Validate no duplicate active rate for same currency pair in overlapping effective period
        if ("ACTIVE".equalsIgnoreCase(rate.getStatus())) {
            List<ExchangeRate> overlapping = rateRepo.findOverlappingActiveRates(
                rate.getFromCurrency(), rate.getToCurrency(), acc != null ? acc : -1L,
                rate.getEffectiveFrom(), rate.getEffectiveTo(), null
            );
            if (!overlapping.isEmpty()) {
                throw new RuntimeException("An active exchange rate already exists for " +
                    rate.getFromCurrency() + " → " + rate.getToCurrency() + " in the specified effective period");
            }
        }

        ExchangeRate saved = rateRepo.save(rate);
        logAuditRecord("CREATE", "EXCHANGE_RATE", saved.getId(), null, formatExchangeRate(saved),
            saved.getFromCurrency(), saved.getToCurrency(), null, saved.getRate(), "MANUAL", getCurrentUserName());
        return saved;
    }

    @Transactional
    public ExchangeRate updateRate(Long id, ExchangeRate updated) {
        ExchangeRate existing = getRateById(id);
        Long acc = accountId();

        if (updated.getFromCurrency() != null) updated.setFromCurrency(updated.getFromCurrency().trim().toUpperCase());
        if (updated.getToCurrency() != null) updated.setToCurrency(updated.getToCurrency().trim().toUpperCase());

        if (updated.getFromCurrency() != null && updated.getFromCurrency().equalsIgnoreCase(updated.getToCurrency())) {
            throw new RuntimeException("From and To currency cannot be the same");
        }

        String oldVal = formatExchangeRate(existing);

        if (updated.getEffectiveFrom() != null) existing.setEffectiveFrom(updated.getEffectiveFrom());
        if (updated.getEffectiveTo() != null) existing.setEffectiveTo(updated.getEffectiveTo());
        if (updated.getEffectiveDate() != null) existing.setEffectiveDate(updated.getEffectiveDate());
        if (updated.getRate() != null) existing.setRate(updated.getRate());
        if (updated.getSource() != null) existing.setSource(updated.getSource());
        if (updated.getRateType() != null) existing.setRateType(updated.getRateType());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        if (updated.getNotes() != null) existing.setNotes(updated.getNotes());

        // Validate overlapping active rate
        if ("ACTIVE".equalsIgnoreCase(existing.getStatus())) {
            List<ExchangeRate> overlapping = rateRepo.findOverlappingActiveRates(
                existing.getFromCurrency(), existing.getToCurrency(), acc != null ? acc : -1L,
                existing.getEffectiveFrom(), existing.getEffectiveTo(), id
            );
            if (!overlapping.isEmpty()) {
                throw new RuntimeException("An active exchange rate already exists for " +
                    existing.getFromCurrency() + " → " + existing.getToCurrency() + " in the specified effective period");
            }
        }

        ExchangeRate saved = rateRepo.save(existing);
        logAuditRecord("UPDATE", "EXCHANGE_RATE", saved.getId(), oldVal, formatExchangeRate(saved),
            saved.getFromCurrency(), saved.getToCurrency(), existing.getRate(), saved.getRate(), "MANUAL", getCurrentUserName());
        return saved;
    }

    @Transactional
    public void deleteRate(Long id) {
        ExchangeRate existing = getRateById(id);
        String oldVal = formatExchangeRate(existing);
        rateRepo.deleteById(id);
        logAuditRecord("DELETE", "EXCHANGE_RATE", id, oldVal, null,
            existing.getFromCurrency(), existing.getToCurrency(), existing.getRate(), null, "MANUAL", getCurrentUserName());
    }

    public List<ExchangeRate> getRateHistory(String from, String to) {
        Long acc = accountId();
        return rateRepo.findHistory(from, to, acc != null ? acc : -1L);
    }

    /**
     * Point-in-time exchange rate for historical transaction retention.
     * Retains the rate active on transaction date (txDate).
     */
    public BigDecimal getRateOnDate(String fromCode, String toCode, LocalDate txDate) {
        if (fromCode == null || toCode == null || fromCode.equalsIgnoreCase(toCode)) {
            return BigDecimal.ONE;
        }
        Long acc = accountId();
        LocalDate dateToUse = txDate != null ? txDate : LocalDate.now();

        List<ExchangeRate> rates = rateRepo.findRatesOnDate(fromCode, toCode, acc != null ? acc : -1L, dateToUse);
        if (!rates.isEmpty()) {
            return rates.get(0).getRate();
        }

        // Try reverse rate
        List<ExchangeRate> reverse = rateRepo.findRatesOnDate(toCode, fromCode, acc != null ? acc : -1L, dateToUse);
        if (!reverse.isEmpty()) {
            return BigDecimal.ONE.divide(reverse.get(0).getRate(), 6, RoundingMode.HALF_UP);
        }

        // Fall back to current active rate
        return getActiveRate(fromCode, toCode);
    }

    // ── CONVERSION ENGINE (MOD-007) ──────────────────────────────────────────

    /**
     * Convert amount from one currency to another using the current active rate.
     * Returns null if same currency (no conversion needed).
     * Throws RuntimeException if rate is missing.
     */
    public BigDecimal convert(BigDecimal amount, String fromCode, String toCode) {
        if (fromCode == null || toCode == null || fromCode.equalsIgnoreCase(toCode)) {
            return amount;
        }
        BigDecimal rate = getActiveRate(fromCode, toCode);
        return amount.multiply(rate).setScale(2, RoundingMode.HALF_UP);
    }

    /**
     * Get active exchange rate. Also checks reverse rate (1/rate).
     */
    public BigDecimal getActiveRate(String fromCode, String toCode) {
        Long acc = accountId();
        LocalDate today = LocalDate.now();

        Optional<ExchangeRate> direct = rateRepo.findActiveRate(fromCode, toCode, acc != null ? acc : -1L, today);
        if (direct.isPresent()) return direct.get().getRate();

        // Try reverse
        Optional<ExchangeRate> reverse = rateRepo.findActiveRate(toCode, fromCode, acc != null ? acc : -1L, today);
        if (reverse.isPresent()) {
            return BigDecimal.ONE.divide(reverse.get().getRate(), 6, RoundingMode.HALF_UP);
        }

        throw new RuntimeException("Exchange rate not found: " + fromCode + " → " + toCode);
    }

    /** Convenience: return rate as Double (for API). Returns null if same currency. */
    public Map<String, Object> convertApi(BigDecimal amount, String from, String to) {
        if (from.equalsIgnoreCase(to)) {
            return Map.of("amount", amount, "rate", 1.0, "from", from, "to", to, "result", amount);
        }
        BigDecimal rate = getActiveRate(from, to);
        BigDecimal result = amount.multiply(rate).setScale(2, RoundingMode.HALF_UP);
        return Map.of("amount", amount, "rate", rate, "from", from, "to", to, "result", result);
    }

    // ── AUDIT LOG ────────────────────────────────────────────────────────────

    public void logAuditRecord(String action, String entityType, Long entityId,
                               String oldValue, String newValue,
                               String oldCurrency, String newCurrency,
                               BigDecimal oldRate, BigDecimal newRate,
                               String changeSource, String changedBy) {
        CurrencyAuditLog log = new CurrencyAuditLog();
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        log.setOldValue(oldValue);
        log.setNewValue(newValue);
        log.setOldCurrency(oldCurrency);
        log.setNewCurrency(newCurrency);
        log.setOldRate(oldRate);
        log.setNewRate(newRate);
        log.setChangeSource(changeSource);
        log.setChangedBy(changedBy != null ? changedBy : getCurrentUserName());
        log.setAccountId(accountId());
        auditRepo.save(log);
    }

    public void logCurrencyChange(String entityType, Long entityId,
                                  String oldCurrency, String newCurrency,
                                  BigDecimal oldRate, BigDecimal newRate,
                                  String changeSource, String changedBy) {
        logAuditRecord("UPDATE", entityType, entityId, null, null, oldCurrency, newCurrency, oldRate, newRate, changeSource, changedBy);
    }

    public List<CurrencyAuditLog> getAuditLog(String entityType, Long entityId) {
        return auditRepo.findByEntityTypeAndEntityIdOrderByChangedAtDesc(entityType, entityId);
    }

    public List<CurrencyAuditLog> getAllAuditLogs() {
        Long acc = accountId();
        return acc == null ? auditRepo.findAll() : auditRepo.findByAccountIdOrderByChangedAtDesc(acc);
    }

    private String getCurrentUserName() {
        try {
            return appUserService.getLoggedInUser().getEmail();
        } catch (Exception e) {
            return "Admin";
        }
    }

    private String formatCurrencyMaster(CurrencyMaster c) {
        if (c == null) return null;
        return String.format("Code: %s, Name: %s, Symbol: %s, Precision: %d, NumCode: %s, Position: %s, Rounding: %s, Base: %s, Active: %s",
            c.getCode(), c.getName(), c.getSymbol(), c.getDecimalPrecision(), c.getNumericCode(), c.getSymbolPosition(),
            c.getRoundingRule(), c.getIsBaseCurrency(), c.getIsActive());
    }

    private String formatExchangeRate(ExchangeRate r) {
        if (r == null) return null;
        return String.format("1 %s = %s %s (Type: %s, EffFrom: %s, EffTo: %s, Status: %s)",
            r.getFromCurrency(), r.getRate() != null ? r.getRate().toPlainString() : "0", r.getToCurrency(),
            r.getRateType(), r.getEffectiveFrom(), r.getEffectiveTo(), r.getStatus());
    }
}