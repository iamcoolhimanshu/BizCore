package com.codewithhimanshu.whatsapp.controller;

import com.codewithhimanshu.whatsapp.entity.WhatsAppTask;
import com.codewithhimanshu.whatsapp.service.WhatsAppTaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/WhatsAppTask")
@CrossOrigin("*")
public class WhatsAppTaskController {

    @Autowired
    private WhatsAppTaskService service;

    @PostMapping("")
    public WhatsAppTask save(@RequestBody WhatsAppTask data) {
        return service.save(data);
    }

    @PutMapping("/{id}")
    public WhatsAppTask update(@RequestBody WhatsAppTask data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @GetMapping("")
    public List<WhatsAppTask> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public WhatsAppTask getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
