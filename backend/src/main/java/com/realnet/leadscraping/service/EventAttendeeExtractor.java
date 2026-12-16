package com.realnet.leadscraping.service;

import com.realnet.leadscraping.entity.RawLeadCapture;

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
