package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.RawLeadCapture;

import java.util.Map;

public class EventAttendeeExtractor extends ProfileExtractor {

	@Override
	public RawLeadCapture extract(Map<String, Object> record) {
		RawLeadCapture r = super.extract(record);
		String eventName = str(record, "event_name");
		if (eventName != null) {
			r.setSourcePageTitle(eventName);
		}
		return r;
	}
}
