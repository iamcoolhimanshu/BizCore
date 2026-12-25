package com.codewithhimanshu.whatsapp.controller;

import com.codewithhimanshu.whatsapp.entity.WhatsAppSequence;
import com.codewithhimanshu.whatsapp.service.WhatsAppSequenceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/WhatsAppSequence")
@CrossOrigin("*")
public class WhatsAppSequenceController {

    @Autowired
    private WhatsAppSequenceService service;

    @PostMapping("")
    public WhatsAppSequence save(@RequestBody WhatsAppSequence data) {
        return service.save(data);
    }

    @PutMapping("/{id}")
    public WhatsAppSequence update(@RequestBody WhatsAppSequence data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @GetMapping("")
    public List<WhatsAppSequence> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public WhatsAppSequence getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
