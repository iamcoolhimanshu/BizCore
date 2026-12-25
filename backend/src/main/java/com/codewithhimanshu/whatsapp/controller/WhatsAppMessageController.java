package com.codewithhimanshu.whatsapp.controller;

import com.codewithhimanshu.whatsapp.entity.WhatsAppMessage;
import com.codewithhimanshu.whatsapp.service.WhatsAppMessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/WhatsAppMessage")
@CrossOrigin("*")
public class WhatsAppMessageController {

    @Autowired
    private WhatsAppMessageService service;

    @PostMapping("")
    public WhatsAppMessage save(@RequestBody WhatsAppMessage data) {
        return service.save(data);
    }

    @PutMapping("/{id}")
    public WhatsAppMessage update(@RequestBody WhatsAppMessage data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @GetMapping("")
    public List<WhatsAppMessage> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public WhatsAppMessage getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/by-group/{groupId}")
    public List<WhatsAppMessage> getByGroupId(@PathVariable String groupId) {
        return service.getByGroupId(groupId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }
}
