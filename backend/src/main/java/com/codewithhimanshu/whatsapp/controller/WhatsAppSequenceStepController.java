package com.codewithhimanshu.whatsapp.controller;

import com.codewithhimanshu.whatsapp.entity.WhatsAppSequenceStep;
import com.codewithhimanshu.whatsapp.service.WhatsAppSequenceStepService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/WhatsAppSequenceStep")
@CrossOrigin("*")
public class WhatsAppSequenceStepController {

    @Autowired
    private WhatsAppSequenceStepService service;

    @PostMapping("")
    public WhatsAppSequenceStep save(@RequestBody WhatsAppSequenceStep data) {
        return service.save(data);
    }

    @PutMapping("/{id}")
    public WhatsAppSequenceStep update(@RequestBody WhatsAppSequenceStep data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @GetMapping("")
    public List<WhatsAppSequenceStep> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public WhatsAppSequenceStep getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/by-sequence/{sequenceId}")
    public List<WhatsAppSequenceStep> getBySequenceId(@PathVariable String sequenceId) {
        return service.getBySequenceId(sequenceId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
