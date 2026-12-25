package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ProductInventoryRepository;
import com.codewithhimanshu.demo.Entity.ProductInventory;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProductInventoryService {

    @Autowired
    private ProductInventoryRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public ProductInventory save(ProductInventory data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<ProductInventory> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return accountId == null ? repository.findAll() : repository.findByAccountId(accountId);
    }

    public List<ProductInventory> getByVariant(Integer variantId) {
        return repository.findByVariantId(variantId);
    }

    public List<ProductInventory> getByWarehouse(Integer warehouseId) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        return repository.findByAccountIdAndWarehouseId(accountId, warehouseId);
    }

    public ProductInventory getByVariantAndWarehouse(Integer variantId, Integer warehouseId) {
        return repository.findByVariantIdAndWarehouseId(variantId, warehouseId).orElse(null);
    }

    public ProductInventory getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public void deleteById(Integer id) {
        repository.deleteById(id);
    }

    public ProductInventory update(ProductInventory data, Integer id) {
        ProductInventory old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getVariantId() != null)          old.setVariantId(data.getVariantId());
        if (data.getWarehouseId() != null)        old.setWarehouseId(data.getWarehouseId());
        if (data.getQuantityAvailable() != null)  old.setQuantityAvailable(data.getQuantityAvailable());
        if (data.getReservedQuantity() != null)   old.setReservedQuantity(data.getReservedQuantity());
        if (data.getReorderLevel() != null)       old.setReorderLevel(data.getReorderLevel());
        return repository.save(old);
    }
}
