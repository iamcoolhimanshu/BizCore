package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;

import java.util.Map;

/**
 * Maps a single "profile search" result returned by the configured LinkedIn automation
 * connector into a {@link RawLeadCapture}. Field names below match the common connector
 * payload shape (name / headline / company / location / profile_url / email / phone);
 * adjust the keys here if a different provider's schema is used.
 */
public class ProfileExtractor {

	public RawLeadCapture extract(Map<String, Object> record) {
		RawLeadCapture r = new RawLeadCapture();
		r.setExtractedName(str(record, "name", "full_name"));
		r.setExtractedJobTitle(str(record, "headline", "title"));
		r.setExtractedCompany(str(record, "company", "current_company"));
		r.setExtractedCity(str(record, "location", "city"));
		r.setExtractedEmail(str(record, "email"));
		r.setExtractedPhone(str(record, "phone"));
		r.setLinkedinProfileUrl(str(record, "profile_url", "linkedin_url"));
		r.setCompanyLinkedinUrl(str(record, "company_url", "company_linkedin_url"));
		r.setCurrentCompany(str(record, "company", "current_company"));
		r.setExperienceLevel(str(record, "seniority", "experience_level"));
		r.setFollowerCount(intVal(record, "follower_count"));
		r.setMutualConnections(intVal(record, "mutual_connections"));
		return r;
	}

	protected String str(Map<String, Object> m, String... keys) {
		for (String k : keys) {
			Object v = m.get(k);
			if (v != null && !v.toString().isBlank()) {
				return v.toString();
			}
		}
		return null;
	}

	protected Integer intVal(Map<String, Object> m, String key) {
		Object v = m.get(key);
		return v instanceof Number ? ((Number) v).intValue() : null;
	}
}
