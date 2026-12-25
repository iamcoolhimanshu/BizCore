package com.codewithhimanshu.partner.service;

import com.codewithhimanshu.partner.entity.*;
import com.codewithhimanshu.partner.repository.*;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class PartnerService {

	@Autowired
	private ReferralPartnerRepository referralRepo;
	@Autowired
	private ChannelPartnerRepository channelRepo;
	@Autowired
	private StoreMasterRepository storeRepo;

	@Autowired
	private AppUserServiceImpl appUserService;

	private Long currentUserId() {
		try {
			return appUserService.getLoggedInUserId();
		} catch (Exception e) {
			return null;
		}
	}

	private final AtomicLong rpSeq = new AtomicLong();
	private final AtomicLong cpSeq = new AtomicLong();
	private final AtomicLong stSeq = new AtomicLong();

	public List<ReferralPartner> getAllReferralPartners() {
		return referralRepo.findAllByOrderByCreatedAtDesc();
	}

	public ReferralPartner getReferralPartnerById(Long id) {
		return referralRepo.findById(id).orElseThrow(() -> new RuntimeException("Referral Partner not found: " + id));
	}

	public ReferralPartner createReferralPartner(ReferralPartner rp) {
		if (rp.getReferralPartnerId() == null || rp.getReferralPartnerId().isBlank()) {
			long count = referralRepo.count() + rpSeq.incrementAndGet();
			rp.setReferralPartnerId(String.format("RP-%04d", count));
		}
		if (rp.getStatus() == null || rp.getStatus().isBlank()) {
			rp.setStatus("Active");
		}
		rp.setCreatedBy(currentUserId());
		rp.setUpdatedBy(currentUserId());
		return referralRepo.save(rp);
	}

	public ReferralPartner updateReferralPartner(Long id, ReferralPartner rp) {
		ReferralPartner existing = getReferralPartnerById(id);
		existing.setReferralPartnerName(rp.getReferralPartnerName());
		existing.setReferralCode(rp.getReferralCode());
		existing.setPartnerType(rp.getPartnerType());
		existing.setContactPerson(rp.getContactPerson());
		existing.setMobileNumber(rp.getMobileNumber());
		existing.setEmail(rp.getEmail());
		existing.setAddress(rp.getAddress());
		existing.setCity(rp.getCity());
		existing.setState(rp.getState());
		existing.setCountry(rp.getCountry());
		existing.setNotificationPreference(rp.getNotificationPreference());
		existing.setCreditWindowDays(rp.getCreditWindowDays());
		existing.setCommissionType(rp.getCommissionType());
		existing.setCommissionValue(rp.getCommissionValue());
		existing.setBankDetails(rp.getBankDetails());
		existing.setPanOrTaxId(rp.getPanOrTaxId());
		existing.setStatus(rp.getStatus());
		existing.setNotes(rp.getNotes());
		existing.setUpdatedAt(LocalDateTime.now());
		existing.setUpdatedBy(currentUserId());
		return referralRepo.save(existing);
	}

	public void deleteReferralPartner(Long id) {
		referralRepo.deleteById(id);
	}

	public List<ChannelPartner> getAllChannelPartners() {
		return channelRepo.findAllByOrderByCreatedAtDesc();
	}

	public ChannelPartner getChannelPartnerById(Long id) {
		return channelRepo.findById(id).orElseThrow(() -> new RuntimeException("Channel Partner not found: " + id));
	}

	public ChannelPartner createChannelPartner(ChannelPartner cp) {
		if (cp.getChannelPartnerId() == null || cp.getChannelPartnerId().isBlank()) {
			long count = channelRepo.count() + cpSeq.incrementAndGet();
			cp.setChannelPartnerId(String.format("CHPRTNR%04d", count));
		}
		if (cp.getStatus() == null || cp.getStatus().isBlank()) {
			cp.setStatus("Active");
		}
		cp.setCreatedBy(currentUserId());
		cp.setUpdatedBy(currentUserId());
		return channelRepo.save(cp);
	}

	public ChannelPartner updateChannelPartner(Long id, ChannelPartner cp) {
		ChannelPartner existing = getChannelPartnerById(id);
		existing.setChannelPartnerName(cp.getChannelPartnerName());
		existing.setPartnerType(cp.getPartnerType());
		existing.setBusinessFunction(cp.getBusinessFunction());
		existing.setEnterprisePartnerManager(cp.getEnterprisePartnerManager());
		existing.setPartnerManager(cp.getPartnerManager());
		existing.setParentChannelPartner(cp.getParentChannelPartner());
		existing.setCompany(cp.getCompany());
		existing.setContactPerson(cp.getContactPerson());
		existing.setMobileNumber(cp.getMobileNumber());
		existing.setEmail(cp.getEmail());
		existing.setAddress(cp.getAddress());
		existing.setGstNumber(cp.getGstNumber());
		existing.setPanNumber(cp.getPanNumber());
		existing.setTerritory(cp.getTerritory());
		existing.setChannelCode(cp.getChannelCode());
		existing.setAgreementStartDate(cp.getAgreementStartDate());
		existing.setAgreementEndDate(cp.getAgreementEndDate());
		existing.setStatus(cp.getStatus());
		existing.setActivityNotes(cp.getActivityNotes());
		existing.setUpdatedAt(LocalDateTime.now());
		existing.setUpdatedBy(currentUserId());
		return channelRepo.save(existing);
	}

	public void deleteChannelPartner(Long id) {
		channelRepo.deleteById(id);
	}

	public List<StoreMaster> getAllStores() {
		return storeRepo.findAllByOrderByCreatedAtDesc();
	}

	public StoreMaster getStoreById(Long id) {
		return storeRepo.findById(id).orElseThrow(() -> new RuntimeException("Store not found: " + id));
	}

	public StoreMaster createStore(StoreMaster store) {
		if (store.getStoreId() == null || store.getStoreId().isBlank()) {
			long count = storeRepo.count() + stSeq.incrementAndGet();
			store.setStoreId(String.format("STR-%04d", count));
		}
		if (store.getStatus() == null || store.getStatus().isBlank()) {
			store.setStatus("Active");
		}
		store.setCreatedBy(currentUserId());
		store.setUpdatedBy(currentUserId());
		return storeRepo.save(store);
	}

	public StoreMaster updateStore(Long id, StoreMaster store) {
		StoreMaster existing = getStoreById(id);
		existing.setStoreCode(store.getStoreCode());
		existing.setStoreName(store.getStoreName());
		existing.setStoreType(store.getStoreType());
		existing.setOwnerName(store.getOwnerName());
		existing.setContactPerson(store.getContactPerson());
		existing.setMobileNumber(store.getMobileNumber());
		existing.setEmail(store.getEmail());
		existing.setAddress(store.getAddress());
		existing.setCity(store.getCity());
		existing.setState(store.getState());
		existing.setPincode(store.getPincode());
		existing.setGpsLatitude(store.getGpsLatitude());
		existing.setGpsLongitude(store.getGpsLongitude());
		existing.setTerritory(store.getTerritory());
		existing.setBeatName(store.getBeatName());
		existing.setOpeningDate(store.getOpeningDate());
		existing.setGstNumber(store.getGstNumber());
		existing.setStatus(store.getStatus());
		existing.setNotes(store.getNotes());
		existing.setUpdatedAt(LocalDateTime.now());
		existing.setUpdatedBy(currentUserId());
		return storeRepo.save(existing);
	}

	public void deleteStore(Long id) {
		storeRepo.deleteById(id);
	}
}