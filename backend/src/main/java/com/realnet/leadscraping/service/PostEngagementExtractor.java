package com.realnet.leadscraping.service;

import com.realnet.leadscraping.entity.RawLeadCapture;

import java.util.Map;

/** Maps a "post engagement" (like/comment) record from the LinkedIn automation connector. */
public class PostEngagementExtractor extends ProfileExtractor {

	@Override
	public RawLeadCapture extract(Map<String, Object> record) {
		RawLeadCapture r = super.extract(record);
		String postTitle = str(record, "post_title", "post_url");
		if (postTitle != null) {
			r.setSourcePageTitle(postTitle);
		}
		return r;
	}
}
