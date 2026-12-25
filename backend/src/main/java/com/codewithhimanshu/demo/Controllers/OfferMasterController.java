package com.codewithhimanshu.demo.Controllers;

import com.codewithhimanshu.demo.Entity.OfferMaster;
import com.codewithhimanshu.demo.Services.OfferMasterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/OfferMaster")
@CrossOrigin("*")
public class OfferMasterController {

    @Autowired
    private OfferMasterService service;

    @PostMapping("")
    public OfferMaster save(@RequestBody OfferMaster data) {
        return service.save(data);
    }

    @GetMapping("")
    public List<OfferMaster> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public OfferMaster getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/status/{status}")
    public List<OfferMaster> getByStatus(@PathVariable String status) {
        return service.getByStatus(status);
    }

    @PutMapping("/{id}")
    public OfferMaster update(@RequestBody OfferMaster data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteById(id);
    }
}
