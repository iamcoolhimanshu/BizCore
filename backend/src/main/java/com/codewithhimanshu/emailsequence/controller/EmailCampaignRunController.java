package com.codewithhimanshu.emailsequence.controller;

import com.codewithhimanshu.emailsequence.entity.EmailCampaignRun;
import com.codewithhimanshu.emailsequence.service.EmailCampaignRunService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/EmailCampaignRun")
@CrossOrigin("*")
public class EmailCampaignRunController {

    @Autowired
    private EmailCampaignRunService service;

    @PostMapping("")
    public EmailCampaignRun save(@RequestBody EmailCampaignRun data) {
        return service.save(data);
    }

    @PutMapping("/{id}")
    public EmailCampaignRun update(@RequestBody EmailCampaignRun data, @PathVariable Integer id) {
        return service.update(data, id);
    }

    @GetMapping("")
    public List<EmailCampaignRun> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public EmailCampaignRun getById(@PathVariable Integer id) {
        return service.getById(id);
    }

    @GetMapping("/by-sequence/{sequenceId}")
    public List<EmailCampaignRun> getBySequenceId(@PathVariable String sequenceId) {
        return service.getBySequenceId(sequenceId);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.delete(id);
    }

    /**
     * POST /EmailCampaignRun/{id}/execute
     * Triggers async drip email execution for the given run.
     * Marks status → RUNNING, sends each step to each contact, then marks COMPLETED.
     */
    @PostMapping("/{id}/execute")
    public ResponseEntity<Map<String, Object>> execute(@PathVariable Integer id) {
        EmailCampaignRun run = service.getById(id);
        if (run == null) {
            return ResponseEntity.notFound().build();
        }
        if ("Running".equals(run.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "error", "Run is already executing"));
        }

        // Fire async — returns immediately, emails sent in background thread
        service.executeRun(id);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Run #" + id + " launched. Emails are being sent in the background.",
                "runId", id));
    }
}
