package com.codewithhimanshu.whatsapp.service;

import com.codewithhimanshu.whatsapp.entity.WhatsAppSequence;
import com.codewithhimanshu.whatsapp.repository.WhatsAppSequenceRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WhatsAppSequenceService {

    @Autowired
    private WhatsAppSequenceRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public WhatsAppSequence save(WhatsAppSequence data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<WhatsAppSequence> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId == null) return repository.findAll();
        return repository.findByAccountId(accountId);
    }

    public WhatsAppSequence getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public WhatsAppSequence update(WhatsAppSequence data, Integer id) {
        WhatsAppSequence old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getSequence_name() != null) old.setSequence_name(data.getSequence_name());
        if (data.getWa_number() != null) old.setWa_number(data.getWa_number());
        if (data.getTrigger_type() != null) old.setTrigger_type(data.getTrigger_type());
        if (data.getStatus() != null) old.setStatus(data.getStatus());
        if (data.getDescription() != null) old.setDescription(data.getDescription());
        return repository.save(old);
    }

    public void delete(Integer id) {
        repository.deleteById(id);
    }
}
