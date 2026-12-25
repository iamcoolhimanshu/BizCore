package com.codewithhimanshu.whatsapp.controller;

import com.codewithhimanshu.whatsapp.entity.WhatsAppGroup;
import com.codewithhimanshu.whatsapp.service.WhatsAppGroupService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/WhatsAppGroup")
@CrossOrigin("*")
public class WhatsAppGroupController {

    @Autowired
    private WhatsAppGroupService service;

    @PostMapping("")
    public WhatsAppGroup save(@RequestBody WhatsAppGroup data) {
        return service.save(data);
    }

    @PutMapping("/{id}")
    public WhatsAppGroup update(@RequestBody WhatsAppGroup data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @GetMapping("")
    public List<WhatsAppGroup> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public WhatsAppGroup getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
