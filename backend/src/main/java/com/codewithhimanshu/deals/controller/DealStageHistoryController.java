package com.codewithhimanshu.deals.controller;

import com.codewithhimanshu.deals.entity.DealStageHistory;
import com.codewithhimanshu.deals.repository.DealStageHistoryRepository;
import com.codewithhimanshu.deals.service.DealChildService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/DealStageHistory")
@CrossOrigin("*")
public class DealStageHistoryController {

    @Autowired private DealChildService service;
    @Autowired private DealStageHistoryRepository repo;

    /** GET /DealStageHistory  — all records */
    @GetMapping("")
    public List<DealStageHistory> getAll() {
        return repo.findAll();
    }

    /** GET /DealStageHistory/deal/{dealId}  — used by DealPipeline.jsx */
    @GetMapping("/deal/{dealId}")
    public List<DealStageHistory> getByDeal(@PathVariable Integer dealId) {
        return service.getStageHistory(dealId);
    }

    /** GET /DealStageHistory/{id} */
    @GetMapping("/{id}")
    public DealStageHistory getById(@PathVariable Long id) {
        return repo.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
    }

    /** DELETE /DealStageHistory/{id} */
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repo.deleteById(id);
    }
}
