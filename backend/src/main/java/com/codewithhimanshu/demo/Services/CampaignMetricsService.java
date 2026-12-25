package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Entity.CampaignMetrics;
import com.codewithhimanshu.demo.Repository.CampaignMetricsRepository;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CampaignMetricsService {

	private final CampaignMetricsRepository repository;
	private final AppUserServiceImpl appUserService;

	public CampaignMetrics getOrCreate(Integer campaignId) {
		return repository.findByCampaignId(campaignId).orElseGet(() -> {
			CampaignMetrics m = new CampaignMetrics();
			m.setCampaignId(campaignId);
			m.setLastUpdated(LocalDateTime.now());
			Long accountId = appUserService.getLoggedInUserAccountId();
			if (accountId != null)
				m.setAccountId(accountId);
			return repository.save(m);
		});
	}

	public CampaignMetrics getMetrics(Integer campaignId) {
		return repository.findByCampaignId(campaignId).orElse(null);
	}

	/**
	 * Record one engagement event and recompute rates. eventType: SENT / OPEN /
	 * CLICK / REPLY / BOUNCE / UNSUBSCRIBE / CONVERSION
	 */
	public CampaignMetrics recordEvent(Integer campaignId, String eventType) {
		CampaignMetrics m = getOrCreate(campaignId);
		switch (eventType.toUpperCase()) {
		case "SENT":
			m.setTotalSent(safe(m.getTotalSent()) + 1);
			break;
		case "OPEN":
			m.setTotalOpened(safe(m.getTotalOpened()) + 1);
			break;
		case "CLICK":
			m.setTotalClicked(safe(m.getTotalClicked()) + 1);
			break;
		case "REPLY":
			m.setTotalReplied(safe(m.getTotalReplied()) + 1);
			break;
		case "BOUNCE":
			m.setTotalBounced(safe(m.getTotalBounced()) + 1);
			break;
		case "UNSUBSCRIBE":
			m.setTotalUnsubscribed(safe(m.getTotalUnsubscribed()) + 1);
			break;
		case "CONVERSION":
			m.setTotalConversions(safe(m.getTotalConversions()) + 1);
			break;
		}
		recalcRates(m);
		m.setLastUpdated(LocalDateTime.now());
		return repository.save(m);
	}

	/** Bulk update metrics from an external report (e.g. email provider webhook) */
	public CampaignMetrics updateBulk(Integer campaignId, Map<String, Object> data) {
		CampaignMetrics m = getOrCreate(campaignId);
		if (data.containsKey("totalSent"))
			m.setTotalSent(intVal(data.get("totalSent")));
		if (data.containsKey("totalOpened"))
			m.setTotalOpened(intVal(data.get("totalOpened")));
		if (data.containsKey("totalClicked"))
			m.setTotalClicked(intVal(data.get("totalClicked")));
		if (data.containsKey("totalReplied"))
			m.setTotalReplied(intVal(data.get("totalReplied")));
		if (data.containsKey("totalBounced"))
			m.setTotalBounced(intVal(data.get("totalBounced")));
		if (data.containsKey("totalUnsubscribed"))
			m.setTotalUnsubscribed(intVal(data.get("totalUnsubscribed")));
		if (data.containsKey("totalConversions"))
			m.setTotalConversions(intVal(data.get("totalConversions")));
		recalcRates(m);
		m.setLastUpdated(LocalDateTime.now());
		return repository.save(m);
	}

	// ── helpers ──────────────────────────────────────────────────────────────

	private void recalcRates(CampaignMetrics m) {
		int sent = safe(m.getTotalSent());
		if (sent > 0) {
			m.setOpenRate(round((double) safe(m.getTotalOpened()) / sent * 100));
			m.setClickRate(round((double) safe(m.getTotalClicked()) / sent * 100));
			m.setReplyRate(round((double) safe(m.getTotalReplied()) / sent * 100));
			m.setConversionRate(round((double) safe(m.getTotalConversions()) / sent * 100));
		}
	}

	private int safe(Integer v) {
		return v == null ? 0 : v;
	}

	private int intVal(Object v) {
		return v == null ? 0 : Integer.parseInt(v.toString());
	}

	private double round(double v) {
		return Math.round(v * 100.0) / 100.0;
	}
}