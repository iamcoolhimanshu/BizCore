package com.realnet.leadscraping.service;

import com.realnet.leadscraping.entity.LeadEnrichment;
import com.realnet.leadscraping.entity.LeadMaster;

public interface EnrichmentProvider {

	String getProviderName();

	boolean isConfigured();

	LeadEnrichment enrich(LeadMaster lead);
}