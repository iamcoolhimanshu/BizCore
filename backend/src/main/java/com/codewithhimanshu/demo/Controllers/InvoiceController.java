package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.Invoice;
import com.codewithhimanshu.demo.Services.InvoiceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/Invoice")
@CrossOrigin("*")
public class InvoiceController {

    @Autowired
    private InvoiceService service;

    @PostMapping("")
    public Invoice save(@RequestBody Invoice data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<Invoice> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Invoice getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/number/{invoiceNumber}")
    public ResponseEntity<Invoice> getByInvoiceNumber(@PathVariable String invoiceNumber) {
        Invoice invoice = service.getByInvoiceNumber(invoiceNumber);
        return invoice != null ? ResponseEntity.ok(invoice) : ResponseEntity.notFound().build();
    }

    @GetMapping("/customer/{customerId}")
    public List<Invoice> getByCustomer(@PathVariable Integer customerId) {
        return service.getByCustomer(customerId);
    }

    @GetMapping("/status/{status}")
    public List<Invoice> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @PutMapping("/{id}")
    public Invoice update(@RequestBody Invoice data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
