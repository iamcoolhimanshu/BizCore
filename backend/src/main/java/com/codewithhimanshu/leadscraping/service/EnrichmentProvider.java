package com.codewithhimanshu.leadscraping.service;

import com.codewithhimanshu.leadscraping.entity.LeadEnrichment;
import com.codewithhimanshu.leadscraping.entity.LeadMaster;

public interface EnrichmentProvider {

	String getProviderName();

	boolean isConfigured();

	LeadEnrichment enrich(LeadMaster lead);
}