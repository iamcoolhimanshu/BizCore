package com.codewithhimanshu.deals.controller;

import com.codewithhimanshu.deals.entity.DealTimeline;
import com.codewithhimanshu.deals.service.DealTimelineService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/deals")
@CrossOrigin("*")
public class DealTimelineController {

    @Autowired
    private DealTimelineService timelineService;

    @GetMapping("/{dealId}/timeline")
    public List<DealTimeline> getTimeline(@PathVariable Integer dealId) {
        return timelineService.getTimeline(dealId);
    }

    @GetMapping(value = "/{dealId}/timeline", params = "type")
    public List<DealTimeline> getTimelineByType(
            @PathVariable Integer dealId,
            @RequestParam String type) {
        return timelineService.getTimelineByType(dealId, type);
    }

    /**
     * POST /deals/{dealId}/timeline
     * Uses the 11-arg log() — passes entity/subEntity/action from request body.
     */
    @PostMapping("/{dealId}/timeline")
    public DealTimeline logManualEvent(
            @PathVariable Integer dealId,
            @RequestBody DealTimeline entry) {

        entry.setDealId(dealId);

        String entity    = entry.getEntity()    != null ? entry.getEntity()    : "deal";
        String subEntity = entry.getSubEntity() != null ? entry.getSubEntity() : timelineService.mapTypeToSubEntityPublic(entry.getType());
        String action    = entry.getAction()    != null ? entry.getAction()    : "added";

        return timelineService.log(
                dealId,
                entry.getType(),
                entry.getTitle(),
                entry.getDescription(),
                entry.getPerformedBy(),
                entry.getRefId(),
                entry.getMeta(),
                entry.getOccurredAt(),
                entity,
                subEntity,
                action
        );
    }

    @DeleteMapping("/timeline/{timelineId}")
    public ResponseEntity<Void> deleteEntry(@PathVariable Long timelineId) {
        timelineService.deleteEntry(timelineId);
        return ResponseEntity.ok().build();
    }

  
    @GetMapping("/timeline/pending")
    public List<DealTimeline> getPendingEvents() {
        return timelineService.getPendingEvents();
    }
}