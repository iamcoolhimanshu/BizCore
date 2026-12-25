package com.codewithhimanshu.users.service1;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import javax.persistence.criteria.Predicate;
import javax.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.entity1.EnterpriseAuditLog;
import com.codewithhimanshu.users.repository1.EnterpriseAuditLogRepository;

@Service
public class EnterpriseAuditService {

	@Autowired
	private EnterpriseAuditLogRepository auditRepo;

	@Transactional(propagation = Propagation.REQUIRES_NEW)
	public void record(
			Long accountId,
			Long targetUserId,
			String targetUserName,
			Long actorUserId,
			String actorUserName,
			String actionType,
			String moduleName,
			String recordReference,
			String recordId,
			String previousValue,
			String newValue,
			String actionResult,
			String failureReason) {
		try {
			HttpServletRequest req = currentRequest();
			EnterpriseAuditLog entry = new EnterpriseAuditLog();
			entry.setAccountId(accountId);
			entry.setUserId(targetUserId);
			entry.setUserName(targetUserName);
			entry.setActorUserId(actorUserId);
			entry.setActorUserName(actorUserName);
			entry.setActionType(actionType);
			entry.setModuleName(moduleName);
			entry.setRecordReference(recordReference);
			entry.setRecordId(recordId);
			entry.setPreviousValue(truncate(previousValue, 4000));
			entry.setNewValue(truncate(newValue, 4000));
			entry.setIpAddress(UserAgentParser.extractClientIp(req));
			entry.setDeviceInfo(UserAgentParser.formatDeviceSummary(req));
			entry.setTimestamp(new Date());
			entry.setActionResult(actionResult != null ? actionResult : "SUCCESS");
			entry.setFailureReason(truncate(failureReason, 480));
			auditRepo.save(entry);
		} catch (Exception ignored) {
			// Audit failure must never break business transactions
		}
	}

	@Transactional(propagation = Propagation.REQUIRES_NEW)
	public void recordForUser(
			AppUser target,
			AppUser actor,
			String actionType,
			String moduleName,
			String recordReference,
			String recordId,
			String previousValue,
			String newValue,
			String actionResult,
			String failureReason) {
		Long accountId = null;
		if (target != null && target.getAccount() != null) {
			accountId = target.getAccount().getAccount_id();
		} else if (actor != null && actor.getAccount() != null) {
			accountId = actor.getAccount().getAccount_id();
		}
		record(
			accountId,
			target != null ? target.getUserId() : null,
			target != null ? (target.getFullName() != null ? target.getFullName() : target.getEmail()) : null,
			actor != null ? actor.getUserId() : null,
			actor != null ? (actor.getFullName() != null ? actor.getFullName() : actor.getEmail()) : "System",
			actionType,
			moduleName,
			recordReference,
			recordId,
			previousValue,
			newValue,
			actionResult,
			failureReason
		);
	}

	public Page<EnterpriseAuditLog> search(
			Long scopedAccountId,
			Long userId,
			String moduleName,
			String actionType,
			String actionResult,
			String recordReference,
			String search,
			Date startDate,
			Date endDate,
			int page,
			int size,
			String sortDir) {
		Sort sort = "asc".equalsIgnoreCase(sortDir)
			? Sort.by(Sort.Direction.ASC, "timestamp")
			: Sort.by(Sort.Direction.DESC, "timestamp");
		Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 200), sort);
		Specification<EnterpriseAuditLog> spec = buildSpec(
			scopedAccountId, userId, moduleName, actionType, actionResult, recordReference, search, startDate, endDate
		);
		return auditRepo.findAll(spec, pageable);
	}

	public List<EnterpriseAuditLog> exportList(
			Long scopedAccountId,
			Long userId,
			String moduleName,
			String actionType,
			String actionResult,
			String recordReference,
			String search,
			Date startDate,
			Date endDate) {
		Specification<EnterpriseAuditLog> spec = buildSpec(
			scopedAccountId, userId, moduleName, actionType, actionResult, recordReference, search, startDate, endDate
		);
		return auditRepo.findAll(spec, PageRequest.of(0, 5000, Sort.by(Sort.Direction.DESC, "timestamp"))).getContent();
	}

	private Specification<EnterpriseAuditLog> buildSpec(
			Long scopedAccountId,
			Long userId,
			String moduleName,
			String actionType,
			String actionResult,
			String recordReference,
			String search,
			Date startDate,
			Date endDate) {
		return (root, query, cb) -> {
			List<Predicate> preds = new ArrayList<>();
			if (scopedAccountId != null) {
				preds.add(cb.equal(root.get("accountId"), scopedAccountId));
			}
			if (userId != null) {
				preds.add(cb.or(
					cb.equal(root.get("userId"), userId),
					cb.equal(root.get("actorUserId"), userId)
				));
			}
			if (moduleName != null && !moduleName.isBlank() && !"ALL".equalsIgnoreCase(moduleName)) {
				preds.add(cb.equal(cb.upper(root.get("moduleName")), moduleName.trim().toUpperCase()));
			}
			if (actionType != null && !actionType.isBlank() && !"ALL".equalsIgnoreCase(actionType)) {
				preds.add(cb.equal(cb.upper(root.get("actionType")), actionType.trim().toUpperCase()));
			}
			if (actionResult != null && !actionResult.isBlank() && !"ALL".equalsIgnoreCase(actionResult)) {
				preds.add(cb.equal(cb.upper(root.get("actionResult")), actionResult.trim().toUpperCase()));
			}
			if (recordReference != null && !recordReference.isBlank()) {
				preds.add(cb.like(cb.lower(root.get("recordReference")), "%" + recordReference.trim().toLowerCase() + "%"));
			}
			if (startDate != null) {
				preds.add(cb.greaterThanOrEqualTo(root.get("timestamp"), startDate));
			}
			if (endDate != null) {
				preds.add(cb.lessThanOrEqualTo(root.get("timestamp"), endDate));
			}
			if (search != null && !search.isBlank()) {
				String like = "%" + search.trim().toLowerCase() + "%";
				preds.add(cb.or(
					cb.like(cb.lower(root.get("userName")), like),
					cb.like(cb.lower(root.get("actorUserName")), like),
					cb.like(cb.lower(root.get("actionType")), like),
					cb.like(cb.lower(root.get("moduleName")), like),
					cb.like(cb.lower(root.get("recordReference")), like),
					cb.like(cb.lower(root.get("recordId")), like),
					cb.like(cb.lower(root.get("ipAddress")), like)
				));
			}
			return cb.and(preds.toArray(new Predicate[0]));
		};
	}

	private HttpServletRequest currentRequest() {
		try {
			ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
			return attrs != null ? attrs.getRequest() : null;
		} catch (Exception e) {
			return null;
		}
	}

	private String truncate(String s, int max) {
		if (s == null) return null;
		return s.length() <= max ? s : s.substring(0, max);
	}
}
