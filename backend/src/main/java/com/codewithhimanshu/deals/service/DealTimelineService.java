package com.codewithhimanshu.deals.service;

import com.codewithhimanshu.deals.entity.*;
import com.codewithhimanshu.deals.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DealTimelineService {

	@Autowired
	private DealTimelineRepository timelineRepo;

	public List<DealTimeline> getTimeline(Integer dealId) {
		return timelineRepo.findByDealIdOrderByOccurredAtDesc(dealId);
	}

	public List<DealTimeline> getTimelineByType(Integer dealId, String type) {
		return timelineRepo.findByDealIdAndTypeOrderByOccurredAtDesc(dealId, type.toUpperCase());
	}

	public List<DealTimeline> getPendingEvents() {
		return timelineRepo.findByWfExecFlagIsNull();
	}

	// ── Core log method (11 args) ─────────────────────────────────────────────
	public DealTimeline log(Integer dealId, String type, String title, String description, String performedBy,
			Long refId, String meta, LocalDateTime occurredAt, String entity, String subEntity, String action) {
		DealTimeline entry = DealTimeline.builder().dealId(dealId).type(type).title(title).description(description)
				.performedBy(performedBy).refId(refId).meta(meta)
				.occurredAt(occurredAt != null ? occurredAt : LocalDateTime.now())
				.entity(entity != null ? entity : "deal").subEntity(subEntity).action(action).build();
		return timelineRepo.save(entry);
	}

	// ── Backward-compat overload (8 args) — used by manual POST from controller ─
	public DealTimeline log(Integer dealId, String type, String title, String description, String performedBy,
			Long refId, String meta, LocalDateTime occurredAt) {
		return log(dealId, type, title, description, performedBy, refId, meta, occurredAt, "deal",
				mapTypeToSubEntity(type), "added");
	}

	// ── Mark processed by workflow engine ─────────────────────────────────────
	public void markProcessed(Long timelineId, String rulesApplied) {
		timelineRepo.findById(timelineId).ifPresent(entry -> {
			entry.setWfExecFlag("Y");
			entry.setRulesApplied(rulesApplied);
			timelineRepo.save(entry);
		});
	}

	// ── Convenience helpers ───────────────────────────────────────────────────

	public void logDealCreated(Integer dealId, String dealName, String owner, String stage) {
		log(dealId, "DEAL_CREATED", "Deal Created", "Deal \"" + dealName + "\" was created", owner, null,
				"Stage: " + stage, LocalDateTime.now(), "deal", "Deal", "added");
	}

	public void logStageChange(Integer dealId, String fromStage, String toStage, String moveType, String modifiedBy,
			Long histId) {
		log(dealId, "STAGE_CHANGE", "Stage " + (moveType != null ? moveType : "Changed"),
				"\"" + fromStage + "\" → \"" + toStage + "\"", modifiedBy, histId, "MoveType: " + moveType,
				LocalDateTime.now(), "deal", "StageChange", "updated");
	}

	public void logTask(Integer dealId, DealTask task) {
		log(dealId, "TASK", "Task Added", task.getSubject(), task.getTaskOwner(), task.getId(),
				"Priority: " + task.getPriority() + " | Status: " + task.getStatus(), task.getCreatedAt(), "deal",
				"Task", "added");
	}

	public void logTaskUpdated(Integer dealId, DealTask task) {
		log(dealId, "TASK", "Task Updated", task.getSubject(), task.getTaskOwner(), task.getId(),
				"Priority: " + task.getPriority() + " | Status: " + task.getStatus(), LocalDateTime.now(), "deal",
				"Task", "updated");
	}

	public void logCall(Integer dealId, DealCall call) {
		log(dealId, "CALL", "Call Logged", call.getSubject(), call.getCallOwner(), call.getId(),
				"Type: " + call.getCallType() + " | Status: " + call.getStatus(),
				call.getCreatedAt() != null ? call.getCreatedAt() : LocalDateTime.now(), "deal", "Call", "added");
	}

	public void logCallUpdated(Integer dealId, DealCall call) {
		log(dealId, "CALL", "Call Updated", call.getSubject(), call.getCallOwner(), call.getId(),
				"Type: " + call.getCallType() + " | Status: " + call.getStatus(), LocalDateTime.now(), "deal", "Call",
				"updated");
	}

	public void logNote(Integer dealId, DealNote note) {
		String content = note.getContent() != null ? note.getContent() : "";
		String preview = content.substring(0, Math.min(content.length(), 100));
		log(dealId, "NOTE", "Note Added", preview, note.getCreatedBy(), note.getId(), null, note.getCreatedAt(), "deal",
				"Note", "added");
	}

	public void logQuote(Integer dealId, DealQuote quote) {
		log(dealId, "QUOTE", "Quote Created", quote.getSubject(), null, quote.getId(),
				"Stage: " + quote.getQuoteStage() + " | Total: " + quote.getGrandTotal(), quote.getCreatedAt(), "deal",
				"Quote", "added");
	}

	public void logQuoteUpdated(Integer dealId, DealQuote quote) {
		log(dealId, "QUOTE", "Quote Updated", quote.getSubject(), null, quote.getId(),
				"Stage: " + quote.getQuoteStage() + " | Total: " + quote.getGrandTotal(), LocalDateTime.now(), "deal",
				"Quote", "updated");
	}

	public void logInvoice(Integer dealId, DealInvoice inv) {
		log(dealId, "INVOICE", "Invoice Generated", inv.getSubject(), null, inv.getId(),
				"Status: " + inv.getInvoiceStatus() + " | Total: " + inv.getGrandTotal(),
				inv.getCreatedAt() != null ? inv.getCreatedAt() : LocalDateTime.now(), "deal", "Invoice", "added");
	}

	public void logInvoiceUpdated(Integer dealId, DealInvoice inv) {
		log(dealId, "INVOICE", "Invoice Updated", inv.getSubject(), null, inv.getId(),
				"Status: " + inv.getInvoiceStatus() + " | Total: " + inv.getGrandTotal(), LocalDateTime.now(), "deal",
				"Invoice", "updated");
	}

	public void logSalesOrder(Integer dealId, DealSalesOrder so) {
		log(dealId, "SALES_ORDER", "Sales Order Created", so.getSubject(), null, so.getId(),
				"Status: " + so.getStatus() + " | Total: " + so.getGrandTotal(),
				so.getCreatedAt() != null ? so.getCreatedAt() : LocalDateTime.now(), "deal", "SalesOrder", "added");
	}

	public void logSalesOrderUpdated(Integer dealId, DealSalesOrder so) {
		log(dealId, "SALES_ORDER", "Sales Order Updated", so.getSubject(), null, so.getId(),
				"Status: " + so.getStatus() + " | Total: " + so.getGrandTotal(), LocalDateTime.now(), "deal",
				"SalesOrder", "updated");
	}

	public void logAttachment(Integer dealId, DealAttachment att) {
		log(dealId, "ATTACHMENT", "Attachment Uploaded", att.getFileOriginalName(), att.getUploadedBy(), att.getId(),
				"Size: " + att.getFileSize() + " bytes", att.getUploadedAt(), "deal", "Attachment", "added");
	}

	public void deleteEntry(Long timelineId) {
		timelineRepo.deleteById(timelineId);
	}

	// ── Public wrapper (used by controller) ──────────────────────────────────
	public String mapTypeToSubEntityPublic(String type) {
		return mapTypeToSubEntity(type);
	}

	// ── Helper: map legacy type → subEntity (Java 8/11 compatible) ───────────
	private String mapTypeToSubEntity(String type) {
		if (type == null)
			return "Deal";
		switch (type.toUpperCase()) {
		case "TASK":
			return "Task";
		case "CALL":
			return "Call";
		case "NOTE":
			return "Note";
		case "QUOTE":
			return "Quote";
		case "INVOICE":
			return "Invoice";
		case "SALES_ORDER":
			return "SalesOrder";
		case "ATTACHMENT":
			return "Attachment";
		case "STAGE_CHANGE":
			return "StageChange";
		default:
			return "Deal";
		}
	}
}