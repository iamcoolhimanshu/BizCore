package com.codewithhimanshu.currency.controller;

import com.codewithhimanshu.currency.entity.ItemPrice;
import com.codewithhimanshu.currency.service.ItemPriceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * MOD-006: Item Multi-Currency Pricing API
 *
 * Endpoints:
 *   GET    /api/currency/item-prices              → all prices (account-scoped)
 *   GET    /api/currency/item-prices/item/{itemId} → prices for one item
 *   GET    /api/currency/item-prices/{id}           → single record
 *   POST   /api/currency/item-prices               → create
 *   PUT    /api/currency/item-prices/{id}           → update
 *   DELETE /api/currency/item-prices/{id}           → delete
 *   GET    /api/currency/item-prices/resolve?itemId=&currency= → resolve price
 */
@RestController
@RequestMapping("/api/currency/item-prices")
@CrossOrigin("*")
public class ItemPriceController {

    @Autowired
    private ItemPriceService service;

    @GetMapping
    public ResponseEntity<List<ItemPrice>> getAll() {
        return ResponseEntity.ok(service.getAllPrices());
    }

    @GetMapping("/item/{itemId}")
    public ResponseEntity<List<ItemPrice>> getByItem(@PathVariable Integer itemId) {
        return ResponseEntity.ok(service.getPricesForItem(itemId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ItemPrice> getById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getPriceById(id));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody ItemPrice price) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED).body(service.createPrice(price));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ItemPrice> update(@PathVariable Long id, @RequestBody ItemPrice price) {
        return ResponseEntity.ok(service.updatePrice(id, price));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.deletePrice(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Resolve the best price for an item in a given currency.
     * Falls back to default price + conversion if no direct price exists.
     */
    @GetMapping("/resolve")
    public ResponseEntity<?> resolvePrice(
            @RequestParam Integer itemId,
            @RequestParam String currency) {
        try {
            BigDecimal resolved = service.resolvePrice(itemId, currency);
            return ResponseEntity.ok(Map.of(
                    "itemId", itemId,
                    "currency", currency,
                    "price", resolved
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Bulk resolve prices for multiple items in one currency.
     * Body: { "itemIds": [1,2,3], "currency": "USD" }
     */
    @PostMapping("/resolve-bulk")
    public ResponseEntity<?> resolveBulk(@RequestBody Map<String, Object> body) {
        try {
            @SuppressWarnings("unchecked")
            List<Integer> itemIds = (List<Integer>) body.get("itemIds");
            String currency = body.get("currency").toString();
            return ResponseEntity.ok(service.resolvePrices(itemIds, currency));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}