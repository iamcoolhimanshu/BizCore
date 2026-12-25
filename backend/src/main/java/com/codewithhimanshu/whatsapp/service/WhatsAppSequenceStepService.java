package com.codewithhimanshu.whatsapp.service;

import com.codewithhimanshu.whatsapp.entity.WhatsAppSequenceStep;
import com.codewithhimanshu.whatsapp.repository.WhatsAppSequenceStepRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class WhatsAppSequenceStepService {

    @Autowired
    private WhatsAppSequenceStepRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    public WhatsAppSequenceStep save(WhatsAppSequenceStep data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) data.setAccountId(accountId);
        return repository.save(data);
    }

    public List<WhatsAppSequenceStep> getAll() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId == null) return repository.findAll();
        return repository.findByAccountId(accountId);
    }

    public List<WhatsAppSequenceStep> getBySequenceId(String sequenceId) {
        return repository.findBySequenceIdOrderByStepOrderAsc(sequenceId);
    }

    public WhatsAppSequenceStep getById(Integer id) {
        return repository.findById(id).orElse(null);
    }

    public WhatsAppSequenceStep update(WhatsAppSequenceStep data, Integer id) {
        WhatsAppSequenceStep old = repository.findById(id).orElse(null);
        if (old == null) return data;
        if (data.getSequence_id() != null) old.setSequence_id(data.getSequence_id());
        if (data.getMessage_text() != null) old.setMessage_text(data.getMessage_text());
        if (data.getSend_delay_days() != null) old.setSend_delay_days(data.getSend_delay_days());
        if (data.getStep_order() != null) old.setStep_order(data.getStep_order());
        if (data.getTemplate_id() != null) old.setTemplate_id(data.getTemplate_id());
        if (data.getNotes() != null) old.setNotes(data.getNotes());
        return repository.save(old);
    }

    public void delete(Integer id) {
        repository.deleteById(id);
    }
}
