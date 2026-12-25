package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductVariantRepository;
import com.codewithhimanshu.demo.Entity.ProductVariant;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductVariantService {

    @Autowired
    private ProductVariantRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductVariant save(ProductVariant data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ProductVariant> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ProductVariant> getByProduct(Integer productId) {
        return repository.findByProductId(productId);
    }

    public ProductVariant getBySku(String sku) {
        return repository.findBySku(sku).orElse(null);
    }

    public ProductVariant getByBarcode(String barcode) {
        return repository.findByBarcode(barcode).orElse(null);
    }

    public ProductVariant getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ProductVariant update(ProductVariant data, Integer id) {
        ProductVariant old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getProductId() != null) old.setProductId(data.getProductId());
        if (data.getSku() != null)       old.setSku(data.getSku());
        if (data.getBarcode() != null)   old.setBarcode(data.getBarcode());
        if (data.getSize() != null)      old.setSize(data.getSize());
        if (data.getColor() != null)     old.setColor(data.getColor());
        if (data.getMaterial() != null)  old.setMaterial(data.getMaterial());
        if (data.getWeight() != null)    old.setWeight(data.getWeight());
        if (data.getMrp() != null)       old.setMrp(data.getMrp());
        if (data.getSalePrice() != null) old.setSalePrice(data.getSalePrice());
        if (data.getStatus() != null)    old.setStatus(data.getStatus());
        return repository.save(old);
    }
}
