package com.codewithhimanshu.currency.service;

import com.codewithhimanshu.currency.entity.ItemPrice;
import com.codewithhimanshu.currency.repository.ItemPriceRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

/**
 * MOD-006: Item Pricing Service
 *
 * Pricing logic:
 *   1. Look for a direct price record for (itemId, targetCurrency)
 *   2. If not found, fall back to the default (base) price and convert via CurrencyService
 *   3. If no default price either → throw RuntimeException (caller must handle)
 */
@Service
public class ItemPriceService {

    @Autowired private ItemPriceRepository repo;
    @Autowired private CurrencyService currencyService;
    @Autowired private AppUserServiceImpl appUserService;

    private Long accountId() {
        return appUserService.getLoggedInUserAccountId();
    }

    // ── CRUD ─────────────────────────────────────────────────────────────────

    public List<ItemPrice> getAllPrices() {
        Long acc = accountId();
        return acc == null ? repo.findAll() : repo.findByAccountId(acc);
    }

    public List<ItemPrice> getPricesForItem(Integer itemId) {
        Long acc = accountId();
        if (acc == null) return repo.findAll();
        return repo.findByItemIdAndAccountId(itemId, acc);
    }

    public ItemPrice getPriceById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("ItemPrice not found: " + id));
    }

    @Transactional
    public ItemPrice createPrice(ItemPrice price) {
        Long acc = accountId();
        if (acc != null) price.setAccountId(acc);

        if (repo.existsByItemIdAndCurrencyCodeAndAccountId(
                price.getItemId(), price.getCurrencyCode(), acc)) {
            throw new RuntimeException("Price already exists for item "
                    + price.getItemId() + " in " + price.getCurrencyCode()
                    + ". Use update instead.");
        }

        // Only one default per item
        if (Boolean.TRUE.equals(price.getIsDefault())) {
            clearDefaultFlag(price.getItemId(), acc);
        }
        return repo.save(price);
    }

    @Transactional
    public ItemPrice updatePrice(Long id, ItemPrice updated) {
        ItemPrice existing = getPriceById(id);
        Long acc = accountId();

        if (Boolean.TRUE.equals(updated.getIsDefault())
                && !Boolean.TRUE.equals(existing.getIsDefault())) {
            clearDefaultFlag(existing.getItemId(), acc);
        }

        existing.setPrice(updated.getPrice());
        existing.setIsDefault(updated.getIsDefault());
        existing.setItemName(updated.getItemName());
        return repo.save(existing);
    }

    @Transactional
    public void deletePrice(Long id) {
        repo.deleteById(id);
    }

    // ── PRICING RESOLUTION (MOD-006 Fallback Logic) ──────────────────────────

    /**
     * Resolve the price for an item in the requested currency.
     *
     * Strategy:
     *   Step 1 → direct price in targetCurrency
     *   Step 2 → default/base price converted to targetCurrency
     *
     * @param itemId         Product id
     * @param targetCurrency ISO code of the deal/quote currency
     * @return resolved price in targetCurrency
     */
    public BigDecimal resolvePrice(Integer itemId, String targetCurrency) {
        Long acc = accountId();

        // Step 1: direct price
        Optional<ItemPrice> direct = repo.findByItemIdAndCurrencyCodeAndAccountId(
                itemId, targetCurrency, acc != null ? acc : -1L);
        if (direct.isPresent()) return direct.get().getPrice();

        // Step 2: fall back to default price + convert
        Optional<ItemPrice> defaultPrice = repo.findByItemIdAndIsDefaultTrueAndAccountId(
                itemId, acc != null ? acc : -1L);
        if (defaultPrice.isPresent()) {
            ItemPrice dp = defaultPrice.get();
            if (dp.getCurrencyCode().equalsIgnoreCase(targetCurrency)) {
                return dp.getPrice();
            }
            return currencyService.convert(dp.getPrice(), dp.getCurrencyCode(), targetCurrency);
        }

        throw new RuntimeException("No price found for item " + itemId
                + " in currency " + targetCurrency + " and no default price configured.");
    }

    /**
     * Bulk resolve prices for a list of item IDs (used during deal/invoice line rendering).
     * Returns a map of itemId → resolvedPrice.
     */
    public java.util.Map<Integer, BigDecimal> resolvePrices(
            List<Integer> itemIds, String targetCurrency) {
        java.util.Map<Integer, BigDecimal> result = new java.util.LinkedHashMap<>();
        for (Integer id : itemIds) {
            try {
                result.put(id, resolvePrice(id, targetCurrency));
            } catch (RuntimeException e) {
                result.put(id, null); // caller decides how to handle missing price
            }
        }
        return result;
    }

    // ── HELPERS ──────────────────────────────────────────────────────────────

    private void clearDefaultFlag(Integer itemId, Long accountId) {
        repo.findByItemIdAndIsDefaultTrueAndAccountId(itemId, accountId != null ? accountId : -1L)
                .ifPresent(ip -> {
                    ip.setIsDefault(false);
                    repo.save(ip);
                });
    }
}