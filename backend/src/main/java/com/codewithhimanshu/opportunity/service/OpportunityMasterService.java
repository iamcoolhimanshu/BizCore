package com.codewithhimanshu.opportunity.service;

import com.codewithhimanshu.opportunity.entity.OpportunityMaster;
import com.codewithhimanshu.opportunity.repository.OpportunityMasterRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class OpportunityMasterService {

    @Autowired
    private OpportunityMasterRepository repository;

    @Autowired
    private AppUserServiceImpl appUserService;

    private Long currentUserId() {
        try {
            return appUserService.getLoggedInUserId();
        } catch (Exception e) {
            return null;
        }
    }

    public List<OpportunityMaster> getAll() {
        return repository.findAll();
    }

    public OpportunityMaster getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Opportunity not found: " + id));
    }

    public List<OpportunityMaster> getByProspect(Long prospectId) {
        return repository.findByProspectId(prospectId);
    }

    public List<OpportunityMaster> getByStage(String stage) {
        return repository.findByStage(stage);
    }

    public OpportunityMaster create(OpportunityMaster o) {
        o.setCreatedBy(currentUserId());
        o.setUpdatedBy(currentUserId());
        return repository.save(o);
    }

    public OpportunityMaster update(Long id, OpportunityMaster updated) {
        OpportunityMaster existing = getById(id);
        existing.setProspectId(updated.getProspectId());
        existing.setOpportunityName(updated.getOpportunityName());
        existing.setExpectedRevenue(updated.getExpectedRevenue());
        existing.setStage(updated.getStage());
        existing.setProbabilityPercentage(updated.getProbabilityPercentage());
        existing.setExpectedClosureDate(updated.getExpectedClosureDate());
        existing.setDescription(updated.getDescription());
        existing.setAssignedTo(updated.getAssignedTo());
        existing.setAssignedToName(updated.getAssignedToName());
        existing.setUpdatedBy(currentUserId());
        return repository.save(existing);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }

    public Map<String, Object> getDashboardStats() {
        List<OpportunityMaster> all = repository.findAll();
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", all.size());
        stats.put("closedWon",  all.stream().filter(o -> "CLOSED_WON".equals(o.getStage())).count());
        stats.put("closedLost", all.stream().filter(o -> "CLOSED_LOST".equals(o.getStage())).count());
        stats.put("inNegotiation", all.stream().filter(o -> "NEGOTIATION".equals(o.getStage())).count());
        BigDecimal pipelineValue = all.stream()
                .map(o -> o.getExpectedRevenue() != null ? o.getExpectedRevenue() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.put("pipelineValue", pipelineValue);
        return stats;
    }
}
