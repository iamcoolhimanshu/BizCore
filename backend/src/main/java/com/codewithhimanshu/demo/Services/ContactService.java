package com.codewithhimanshu.demo.Services;

import com.codewithhimanshu.demo.Repository.ContactManagementTypeRepository;
import com.codewithhimanshu.demo.Repository.ContactRepository;
import com.codewithhimanshu.demo.Entity.Contact;
import com.codewithhimanshu.demo.Entity.ContactManagementType;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ContactService {

    // Management type IDs (mirrors contact_management_type_master seed data)
    public static final int SELF_MANAGED     = 1;
    public static final int COMPANY_MANAGED  = 2;
    public static final int PLATFORM_MANAGED = 3;

    @Autowired
    private ContactRepository Repository;

    @Autowired
    private ContactManagementTypeRepository managementTypeRepository;

    @Autowired
    private AppUserServiceImpl appUserService;

    // ── Master Data ──────────────────────────────────────────────────────────

    public List<ContactManagementType> getActiveManagementTypes() {
        return managementTypeRepository.findByStatusTrue();
    }

    // ── CRUD ─────────────────────────────────────────────────────────────────

    public Contact Savedata(Contact data) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId != null) {
            data.setAccountId(accountId);
        }
        Long userId = currentUserId();
        data.setCreatedBy(userId);
        data.setUpdatedBy(userId);
        applyManagementTypeDefaults(data, null);
        return Repository.save(data);
    }

    public List<Contact> getdetails() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId == null) return Repository.findAll();
        return Repository.findByAccountId(accountId);
    }

    public Contact getdetailsbyId(Integer id) {
        return Repository.findById(id).get();
    }

    public void delete_by_id(Integer id) {
        Repository.deleteById(id);
    }

    public Contact update(Contact data, Integer id) {
        Contact old = Repository.findById(id).get();

        // ── Core fields ──────────────────────────────────────────────────────
        if (data.getProducts() != null)         old.setProducts(data.getProducts());
        if (data.getEmail() != null)            old.setEmail(data.getEmail());
        if (data.getDescription() != null)      old.setDescription(data.getDescription());
        if (data.getMailing_city() != null)     old.setMailing_city(data.getMailing_city());
        if (data.getMailing_zip() != null)      old.setMailing_zip(data.getMailing_zip());
        if (data.getMailing_state() != null)    old.setMailing_state(data.getMailing_state());
        if (data.getTitle() != null)            old.setTitle(data.getTitle());
        if (data.getMailing_street() != null)   old.setMailing_street(data.getMailing_street());
        if (data.getHoke_phone() != null)       old.setHoke_phone(data.getHoke_phone());
        if (data.getFirst_name() != null)       old.setFirst_name(data.getFirst_name());
        if (data.getContact_owner() != null)    old.setContact_owner(data.getContact_owner());
        if (data.getLast_name() != null)        old.setLast_name(data.getLast_name());
        if (data.getPhone() != null)            old.setPhone(data.getPhone());
        if (data.getLead_source() != null)      old.setLead_source(data.getLead_source());
        if (data.getMailing_country() != null)  old.setMailing_country(data.getMailing_country());
        if (data.getCompany_name() != null)     old.setCompany_name(data.getCompany_name());
        if (data.getEmail_opt_out() != null)    old.setEmail_opt_out(data.getEmail_opt_out());
        if (data.getMobile_() != null)          old.setMobile_(data.getMobile_());

        // ── B2C fields ───────────────────────────────────────────────────────
        if (data.getCustomer_type() != null)        old.setCustomer_type(data.getCustomer_type());
        if (data.getPrimary_identifier() != null)   old.setPrimary_identifier(data.getPrimary_identifier());
        if (data.getDob() != null)                  old.setDob(data.getDob());
        if (data.getAnniversary() != null)          old.setAnniversary(data.getAnniversary());
        if (data.getGender() != null)               old.setGender(data.getGender());
        if (data.getPreferred_store() != null)      old.setPreferred_store(data.getPreferred_store());
        if (data.getPreferred_channel() != null)    old.setPreferred_channel(data.getPreferred_channel());
        if (data.getHousehold_id() != null)         old.setHousehold_id(data.getHousehold_id());
        if (data.getFamily_role() != null)          old.setFamily_role(data.getFamily_role());
        if (data.getConsent_email() != null)        old.setConsent_email(data.getConsent_email());
        if (data.getConsent_sms() != null)          old.setConsent_sms(data.getConsent_sms());
        if (data.getConsent_whatsapp() != null)     old.setConsent_whatsapp(data.getConsent_whatsapp());
        if (data.getLoyalty_id() != null)           old.setLoyalty_id(data.getLoyalty_id());
        if (data.getLoyalty_tier() != null)         old.setLoyalty_tier(data.getLoyalty_tier());
        if (data.getCustomer_state() != null)       old.setCustomer_state(data.getCustomer_state());

        // ── Management Type ──────────────────────────────────────────────────
        applyManagementTypeDefaults(data, old);

        old.setUpdatedBy(currentUserId());

        return Repository.save(old);
    }

    // ── Private Helpers ──────────────────────────────────────────────────────

    /**
     * Applies management-type-specific business logic, defaults, and audit trail.
     *
     * @param incoming  – the inbound payload (new values)
     * @param existing  – the persisted entity being updated (null on create)
     */
    private void applyManagementTypeDefaults(Contact incoming, Contact existing) {
        Integer newTypeId = incoming.getManagement_type_id();

        // Default to Self Managed when not specified
        if (newTypeId == null) {
            newTypeId = SELF_MANAGED;
            incoming.setManagement_type_id(newTypeId);
        }

        boolean isUpdate = (existing != null);
        Integer oldTypeId = isUpdate ? existing.getManagement_type_id() : null;

        // ── Audit trail on type change ────────────────────────────────────
        if (isUpdate && newTypeId != null && !newTypeId.equals(oldTypeId)) {
            existing.setPrev_management_type_id(oldTypeId);
            existing.setManagement_type_changed_at(LocalDateTime.now());
            try {
                existing.setManagement_type_changed_by(
                    appUserService.getLoggedInUserAccountId() != null
                        ? appUserService.getLoggedInUserAccountId().intValue()
                        : null
                );
            } catch (Exception ignored) {}
        }

        Contact target = isUpdate ? existing : incoming;
        target.setManagement_type_id(newTypeId);

        switch (newTypeId) {

            case SELF_MANAGED:
                // User manages own profile – clear restricted fields
                target.setVerified_badge(false);
                target.setCompliance_status(null);
                target.setFraud_check_status(null);
                if (incoming.getVerification_status() == null) {
                    target.setVerification_status("pending");
                } else {
                    target.setVerification_status(incoming.getVerification_status());
                }
                // Company conditional fields not applicable
                if (incoming.getDepartment() != null)          target.setDepartment(incoming.getDepartment());
                if (incoming.getEmployee_role() != null)       target.setEmployee_role(incoming.getEmployee_role());
                if (incoming.getReporting_manager() != null)   target.setReporting_manager(incoming.getReporting_manager());
                break;

            case COMPANY_MANAGED:
                // Company admin manages the contact
                if (incoming.getCompany_id() != null)          target.setCompany_id(incoming.getCompany_id());
                if (incoming.getDepartment() != null)          target.setDepartment(incoming.getDepartment());
                if (incoming.getEmployee_role() != null)       target.setEmployee_role(incoming.getEmployee_role());
                if (incoming.getReporting_manager() != null)   target.setReporting_manager(incoming.getReporting_manager());
                if (incoming.getVerification_status() == null) {
                    target.setVerification_status("pending");
                } else {
                    target.setVerification_status(incoming.getVerification_status());
                }
                target.setVerified_badge(false);
                break;

            case PLATFORM_MANAGED:
                // Platform fully manages – enable verification workflow
                if (incoming.getVerification_status() == null) {
                    target.setVerification_status("under_review");
                } else {
                    target.setVerification_status(incoming.getVerification_status());
                }
                if (incoming.getCompliance_status() == null) {
                    target.setCompliance_status("pending");
                } else {
                    target.setCompliance_status(incoming.getCompliance_status());
                }
                if (incoming.getFraud_check_status() == null) {
                    target.setFraud_check_status("pending");
                } else {
                    target.setFraud_check_status(incoming.getFraud_check_status());
                }
                // Badge granted only when verification_status = verified
                target.setVerified_badge(
                    "verified".equalsIgnoreCase(target.getVerification_status())
                );
                // Clear company-only conditional fields
                if (incoming.getDepartment() != null)          target.setDepartment(incoming.getDepartment());
                if (incoming.getEmployee_role() != null)       target.setEmployee_role(incoming.getEmployee_role());
                if (incoming.getReporting_manager() != null)   target.setReporting_manager(incoming.getReporting_manager());
                break;

            default:
                break;
        }

        // Propagate managed_by from payload
        if (incoming.getManaged_by() != null) {
            target.setManaged_by(incoming.getManaged_by());
        }
    }

    private Long currentUserId() {
        try {
            return appUserService.getLoggedInUserId();
        } catch (Exception e) {
            return null;
        }
    }
}