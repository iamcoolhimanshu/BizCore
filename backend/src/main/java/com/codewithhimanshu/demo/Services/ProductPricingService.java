package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductPricingRepository;
import com.codewithhimanshu.demo.Entity.ProductPricing;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductPricingService {

    @Autowired
    private ProductPricingRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductPricing save(ProductPricing data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ProductPricing> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ProductPricing> getByProduct(Integer productId) {
        return repository.findByProductId(productId);
    }

    public List<ProductPricing> getByPriceType(String priceType) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndPriceType(accountId, priceType);
    }

    public List<ProductPricing> getByStatus(String status) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndStatus(accountId, status);
    }

    public ProductPricing getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ProductPricing update(ProductPricing data, Integer id) {
        ProductPricing old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getProductId() != null)      old.setProductId(data.getProductId());
        if (data.getPriceType() != null)      old.setPriceType(data.getPriceType());
        if (data.getAmount() != null)         old.setAmount(data.getAmount());
        if (data.getCurrency() != null)       old.setCurrency(data.getCurrency());
        if (data.getDiscountType() != null)   old.setDiscountType(data.getDiscountType());
        if (data.getDiscountValue() != null)  old.setDiscountValue(data.getDiscountValue());
        if (data.getTaxPercentage() != null)  old.setTaxPercentage(data.getTaxPercentage());
        if (data.getEffectiveFrom() != null)  old.setEffectiveFrom(data.getEffectiveFrom());
        if (data.getEffectiveTo() != null)    old.setEffectiveTo(data.getEffectiveTo());
        if (data.getStatus() != null)         old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
