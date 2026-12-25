package com.codewithhimanshu.currency.repository;

import com.codewithhimanshu.currency.entity.ItemPrice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ItemPriceRepository extends JpaRepository<ItemPrice, Long> {

    /** All prices for a specific item (all currencies) */
    List<ItemPrice> findByItemIdAndAccountId(Integer itemId, Long accountId);

    /** All prices in a given currency for an account */
    List<ItemPrice> findByCurrencyCodeAndAccountId(String currencyCode, Long accountId);

    /** Price for a specific item in a specific currency */
    Optional<ItemPrice> findByItemIdAndCurrencyCodeAndAccountId(
            Integer itemId, String currencyCode, Long accountId);

    /** The default/base price for an item */
    Optional<ItemPrice> findByItemIdAndIsDefaultTrueAndAccountId(Integer itemId, Long accountId);

    /** All prices across the account */
    List<ItemPrice> findByAccountId(Long accountId);

    /** Check existence */
    boolean existsByItemIdAndCurrencyCodeAndAccountId(Integer itemId, String currencyCode, Long accountId);

    /**
     * Fetch prices for multiple items in one shot (for deal line-item rendering).
     */
    @Query("SELECT ip FROM ItemPrice ip WHERE ip.itemId IN :itemIds " +
           "AND ip.currencyCode = :currency AND ip.accountId = :accountId")
    List<ItemPrice> findByItemIdsAndCurrency(
            @Param("itemIds") List<Integer> itemIds,
            @Param("currency") String currencyCode,
            @Param("accountId") Long accountId);
}