package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.Shipment_t;
import com.codewithhimanshu.demo.Repository.ShipmentRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ShipmentService {

    @Autowired private ShipmentRepository repo;
    @Autowired private AppUserServiceImpl appUserService;

    private Long accountId() { return appUserService.getLoggedInUserAccountId(); }

    public List<Shipment_t> getAll() {
        Long acc = accountId();
        if (acc == null) return repo.findAll();
        return repo.findByAccountIdOrderByCreatedAtDesc(acc);
    }

    public Shipment_t getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Shipment not found: " + id));
    }

    public Shipment_t create(Shipment_t e) {
        Long acc = accountId();
        if (acc != null) e.setAccountId(acc);
        Long userId = appUserService.getLoggedInUserId();
        e.setCreatedBy(userId);
        e.setUpdatedBy(userId);
        if (e.getStatus() == null || e.getStatus().isBlank()) e.setStatus("PENDING");
        return repo.save(e);
    }

    public Shipment_t update(Long id, Shipment_t body) {
        Shipment_t e = getById(id);
        e.setShipmentNo(body.getShipmentNo());
        e.setShipmentDate(body.getShipmentDate());
        e.setCustomerName(body.getCustomerName());
        e.setSalesOrderNo(body.getSalesOrderNo());
        e.setCarrier(body.getCarrier());
        e.setTrackingNumber(body.getTrackingNumber());
        e.setShippingMethod(body.getShippingMethod());
        e.setStatus(body.getStatus());
        e.setDeliveryDate(body.getDeliveryDate());
        e.setShipFrom(body.getShipFrom());
        e.setShipTo(body.getShipTo());
        e.setNotes(body.getNotes());
        e.setItemsJson(body.getItemsJson());
        e.setUpdatedBy(appUserService.getLoggedInUserId());
        return repo.save(e);
    }

    public void delete(Long id) { repo.deleteById(id); }
}
