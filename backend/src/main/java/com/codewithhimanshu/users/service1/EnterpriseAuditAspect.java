package com.codewithhimanshu.users.service1;

import javax.servlet.http.HttpServletRequest;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.codewithhimanshu.users.entity1.AppUser;

@Aspect
@Component
public class EnterpriseAuditAspect {

	@Autowired
	private EnterpriseAuditService auditService;

	@Autowired
	private AppUserServiceImpl userService;

	@Around("@annotation(org.springframework.web.bind.annotation.PostMapping) || " +
			"@annotation(org.springframework.web.bind.annotation.PutMapping) || " +
			"@annotation(org.springframework.web.bind.annotation.DeleteMapping)")
	public Object auditWriteOperations(ProceedingJoinPoint pjp) throws Throwable {
		HttpServletRequest req = null;
		try {
			ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
			req = attrs != null ? attrs.getRequest() : null;
		} catch (Exception ignored) {}

		if (req == null) {
			return pjp.proceed();
		}

		String uri = req.getRequestURI();
		String method = req.getMethod();
		String module = resolveModule(uri);
		if (module == null) {
			return pjp.proceed();
		}

		AppUser actor = null;
		try {
			actor = userService.getLoggedInUser();
		} catch (Exception ignored) {}

		if (actor == null) {
			return pjp.proceed();
		}

		String actionType = resolveActionType(method, uri, module);
		String recordRef = uri;
		String recordId = extractTrailingId(uri);
		Long accountId = actor.getAccount() != null ? actor.getAccount().getAccount_id() : null;

		try {
			Object result = pjp.proceed();
			auditService.record(
				accountId,
				actor.getUserId(),
				actor.getFullName() != null ? actor.getFullName() : actor.getEmail(),
				actor.getUserId(),
				actor.getFullName() != null ? actor.getFullName() : actor.getEmail(),
				actionType,
				module,
				recordRef,
				recordId,
				null,
				method + " " + uri,
				"SUCCESS",
				null
			);
			return result;
		} catch (Throwable ex) {
			auditService.record(
				accountId,
				actor.getUserId(),
				actor.getFullName() != null ? actor.getFullName() : actor.getEmail(),
				actor.getUserId(),
				actor.getFullName() != null ? actor.getFullName() : actor.getEmail(),
				actionType,
				module,
				recordRef,
				recordId,
				null,
				method + " " + uri,
				"FAILED",
				ex.getMessage()
			);
			throw ex;
		}
	}

	private String resolveModule(String uri) {
		if (uri == null) return null;
		String u = uri.toLowerCase();
		// Skip manage-users/security/token since those are logged with rich before/after details directly
		if (u.startsWith("/token/") || u.contains("/manage-users/")) return null;
		if (u.contains("/customer")) return "CUSTOMERS";
		if (u.contains("/salesorder") || u.contains("/sales-order") || u.contains("/so/")) return "SALES_ORDER";
		if (u.contains("/purchase") || u.contains("/po/") || u.contains("/procurement")) return "PURCHASE_ORDER";
		if (u.contains("/invoice")) return "INVOICE";
		if (u.contains("/workorder") || u.contains("/work-order")) return "WORK_ORDER";
		if (u.contains("/inventory") || u.contains("/stock")) return "INVENTORY";
		if (u.contains("/approval")) return "APPROVALS";
		if (u.contains("/rolemaster") || u.contains("/role")) return "ROLES";
		if (u.contains("/menuaccess") || u.contains("/permission")) return "PERMISSIONS";
		if (u.contains("/orgsetup") || u.contains("/currency") || u.contains("/settings") || u.contains("/rule")) return "SYSTEM";
		return null;
	}

	private String resolveActionType(String method, String uri, String module) {
		String u = uri.toLowerCase();
		if (u.contains("approve")) return "APPROVED";
		if (u.contains("reject")) return "REJECTED";
		if ("DELETE".equalsIgnoreCase(method)) return module + "_DELETED";
		if ("PUT".equalsIgnoreCase(method)) return module + "_UPDATED";
		return module + "_CREATED";
	}

	private String extractTrailingId(String uri) {
		if (uri == null) return null;
		String[] parts = uri.split("/");
		for (int i = parts.length - 1; i >= 0; i--) {
			if (parts[i].matches("\\d+")) {
				return parts[i];
			}
		}
		return null;
	}
}
