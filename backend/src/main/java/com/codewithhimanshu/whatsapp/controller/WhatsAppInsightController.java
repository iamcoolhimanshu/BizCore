package com.codewithhimanshu.whatsapp.controller;

import com.codewithhimanshu.whatsapp.entity.WhatsAppInsight;
import com.codewithhimanshu.whatsapp.service.WhatsAppInsightService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/WhatsAppInsight")
@CrossOrigin("*")
public class WhatsAppInsightController {

    @Autowired
    private WhatsAppInsightService service;

    @PostMapping("")
    public WhatsAppInsight save(@RequestBody WhatsAppInsight data) {
        return service.save(data);
    }

    @PutMapping("/{id}")
    public WhatsAppInsight update(@RequestBody WhatsAppInsight data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @GetMapping("")
    public List<WhatsAppInsight> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public WhatsAppInsight getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/by-group/{groupId}")
    public List<WhatsAppInsight> getByGroupId(@PathVariable String groupId) {
        return service.getByGroupId(groupId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
