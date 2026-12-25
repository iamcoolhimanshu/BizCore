package com.codewithhimanshu.calendar.service;

import com.codewithhimanshu.calendar.entity.CalendarAssignmentHistory;
import com.codewithhimanshu.calendar.entity.CompanyCalendarMapping;
import com.codewithhimanshu.calendar.entity.EngineerException;
import com.codewithhimanshu.calendar.entity.LocationException;
import com.codewithhimanshu.calendar.repository.CalendarAssignmentHistoryRepository;
import com.codewithhimanshu.calendar.repository.CompanyCalendarMappingRepository;
import com.codewithhimanshu.calendar.repository.EngineerExceptionRepository;
import com.codewithhimanshu.calendar.repository.LocationExceptionRepository;
import com.codewithhimanshu.users.entity1.AppUser;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CalendarExceptionService {

    @Autowired
    private LocationExceptionRepository locationExceptionRepository;

    @Autowired
    private EngineerExceptionRepository engineerExceptionRepository;

    @Autowired
    private CompanyCalendarMappingRepository companyMappingRepository;

    @Autowired
    private CalendarAssignmentHistoryRepository historyRepository;

    @Autowired
    private AppUserServiceImpl appUserService;

    private Long getAccountId() {
        try {
            return appUserService.getLoggedInUserAccountId();
        } catch (Exception e) {
            return null;
        }
    }

    private Long getUserId() {
        try {
            return appUserService.getLoggedInUserId();
        } catch (Exception e) {
            return null;
        }
    }

    private String getUserDisplayName() {
        try {
            AppUser u = appUserService.getLoggedInUser();
            if (u != null) {
                return (u.getFullName() != null && !u.getFullName().isBlank()) ? u.getFullName() : u.getUsername();
            }
        } catch (Exception ignored) {}
        return "System";
    }

    private String computeEffectiveStatus(LocalDateTime start, LocalDateTime end, String currentStatus) {
        if ("RESOLVED".equalsIgnoreCase(currentStatus) || "CANCELLED".equalsIgnoreCase(currentStatus)) {
            return currentStatus.toUpperCase();
        }
        LocalDateTime now = LocalDateTime.now();
        if (end != null && now.isAfter(end)) return "EXPIRED";
        if (start != null && now.isBefore(start)) return "UPCOMING";
        return "ACTIVE";
    }

    public void recordHistory(String entityType, Long entityId, String entityName,
                              Long calendarId, String calendarName,
                              String actionType, String details, Long accountIdOverride) {
        try {
            CalendarAssignmentHistory h = new CalendarAssignmentHistory();
            h.setEntityType(entityType);
            h.setEntityId(entityId);
            h.setEntityName(entityName);
            h.setCalendarId(calendarId);
            h.setCalendarName(calendarName);
            h.setActionType(actionType);
            h.setDetails(details);
            h.setPerformedBy(getUserDisplayName());
            h.setPerformedAt(LocalDateTime.now());
            Long accId = accountIdOverride != null ? accountIdOverride : getAccountId();
            if (accId != null) h.setAccountId(accId);
            Long uid = getUserId();
            if (uid != null) {
                h.setCreatedBy(uid);
                h.setUpdatedBy(uid);
            }
            historyRepository.save(h);
        } catch (Exception ignored) {}
    }

    // ── Location-Based Exceptions ─────────────────────────────────────────────

    @Transactional
    public List<LocationException> getAllLocationExceptions() {
        Long accountId = getAccountId();
        List<LocationException> list = (accountId != null)
                ? locationExceptionRepository.findByAccountIdOrderByStartDateTimeDesc(accountId)
                : locationExceptionRepository.findAllByOrderByStartDateTimeDesc();
        for (LocationException ex : list) {
            String computed = computeEffectiveStatus(ex.getStartDateTime(), ex.getEndDateTime(), ex.getStatus());
            if (!computed.equalsIgnoreCase(ex.getStatus())) {
                ex.setStatus(computed);
                locationExceptionRepository.save(ex);
            }
        }
        return list;
    }

    @Transactional
    public LocationException saveLocationException(LocationException ex) {
        if (ex.getExceptionName() == null || ex.getExceptionName().isBlank()) {
            throw new IllegalArgumentException("Exception Name is required.");
        }
        if (ex.getStartDateTime() == null || ex.getEndDateTime() == null) {
            throw new IllegalArgumentException("Start Date & Time and End Date & Time are required.");
        }
        if (ex.getEndDateTime().isBefore(ex.getStartDateTime())) {
            throw new IllegalArgumentException("End Date & Time cannot be before Start Date & Time.");
        }
        Long accountId = getAccountId();
        Long userId = getUserId();

        // Duplicate overlap prevention for same location & affectedArea
        List<LocationException> existingList = (accountId != null)
                ? locationExceptionRepository.findByAccountIdOrderByStartDateTimeDesc(accountId)
                : locationExceptionRepository.findAllByOrderByStartDateTimeDesc();
        for (LocationException other : existingList) {
            if (ex.getId() != null && ex.getId().equals(other.getId())) continue;
            if ("RESOLVED".equalsIgnoreCase(other.getStatus()) || "CANCELLED".equalsIgnoreCase(other.getStatus()) || "EXPIRED".equalsIgnoreCase(other.getStatus())) {
                continue;
            }
            boolean sameLoc = Objects.equals(ex.getLocationId(), other.getLocationId());
            boolean sameArea = Objects.equals(
                    ex.getAffectedArea() != null ? ex.getAffectedArea().trim().toLowerCase() : "",
                    other.getAffectedArea() != null ? other.getAffectedArea().trim().toLowerCase() : "");
            boolean overlaps = !ex.getEndDateTime().isBefore(other.getStartDateTime()) && !ex.getStartDateTime().isAfter(other.getEndDateTime());
            if (sameLoc && sameArea && overlaps) {
                throw new IllegalArgumentException("An active/upcoming location exception already exists for this scope and overlapping time range (" + other.getExceptionCode() + ").");
            }
        }

        if (ex.getId() != null) {
            LocationException current = locationExceptionRepository.findById(ex.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Location exception not found: " + ex.getId()));
            if (accountId != null && current.getAccountId() != null && !accountId.equals(current.getAccountId())) {
                throw new IllegalArgumentException("Access denied.");
            }
            ex.setExceptionCode(current.getExceptionCode());
            ex.setAccountId(current.getAccountId());
            ex.setCreatedBy(current.getCreatedBy());
        } else {
            if (ex.getExceptionCode() == null || ex.getExceptionCode().isBlank()) {
                ex.setExceptionCode("LOC-EXC-" + (System.currentTimeMillis() % 1000000));
            }
            if (accountId != null) ex.setAccountId(accountId);
            if (userId != null) ex.setCreatedBy(userId);
        }
        if (userId != null) ex.setUpdatedBy(userId);
        ex.setStatus(computeEffectiveStatus(ex.getStartDateTime(), ex.getEndDateTime(), ex.getStatus()));
        LocationException saved = locationExceptionRepository.save(ex);
        recordHistory("LOCATION_EXCEPTION", saved.getId(), saved.getExceptionName(), null, saved.getLocationName(),
                ex.getId() != null ? "UPDATED" : "CREATED",
                saved.getExceptionType() + " (" + saved.getAllocationBehaviour() + ")", accountId);
        return saved;
    }

    @Transactional
    public LocationException changeLocationExceptionStatus(Long id, String status) {
        LocationException ex = locationExceptionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Location exception not found: " + id));
        Long accountId = getAccountId();
        if (accountId != null && ex.getAccountId() != null && !accountId.equals(ex.getAccountId())) {
            throw new IllegalArgumentException("Access denied.");
        }
        ex.setStatus(status.toUpperCase());
        if ("RESOLVED".equalsIgnoreCase(status) || "CANCELLED".equalsIgnoreCase(status)) {
            ex.setResolvedBy(getUserDisplayName());
            ex.setResolvedAt(LocalDateTime.now());
        }
        Long userId = getUserId();
        if (userId != null) ex.setUpdatedBy(userId);
        LocationException saved = locationExceptionRepository.save(ex);
        recordHistory("LOCATION_EXCEPTION", saved.getId(), saved.getExceptionName(), null, saved.getLocationName(),
                status.toUpperCase(), "Status changed to " + status.toUpperCase(), accountId);
        return saved;
    }

    @Transactional
    public void deleteLocationException(Long id) {
        LocationException ex = locationExceptionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Location exception not found: " + id));
        Long accountId = getAccountId();
        if (accountId != null && ex.getAccountId() != null && !accountId.equals(ex.getAccountId())) {
            throw new IllegalArgumentException("Access denied.");
        }
        locationExceptionRepository.deleteById(id);
    }

    // ── Engineer-Based Exceptions ─────────────────────────────────────────────

    @Transactional
    public List<EngineerException> getAllEngineerExceptions() {
        Long accountId = getAccountId();
        List<EngineerException> list = (accountId != null)
                ? engineerExceptionRepository.findByAccountIdOrderByStartDateTimeDesc(accountId)
                : engineerExceptionRepository.findAllByOrderByStartDateTimeDesc();
        for (EngineerException ex : list) {
            String computed = computeEffectiveStatus(ex.getStartDateTime(), ex.getEndDateTime(), ex.getStatus());
            if (!computed.equalsIgnoreCase(ex.getStatus())) {
                ex.setStatus(computed);
                engineerExceptionRepository.save(ex);
            }
        }
        return list;
    }

    @Transactional
    public EngineerException saveEngineerException(EngineerException ex) {
        if (ex.getExceptionName() == null || ex.getExceptionName().isBlank()) {
            throw new IllegalArgumentException("Exception Name is required.");
        }
        if (ex.getEngineerId() == null) {
            throw new IllegalArgumentException("Service Engineer is required.");
        }
        if (ex.getStartDateTime() == null || ex.getEndDateTime() == null) {
            throw new IllegalArgumentException("Start Date & Time and End Date & Time are required.");
        }
        if (ex.getEndDateTime().isBefore(ex.getStartDateTime())) {
            throw new IllegalArgumentException("End Date & Time cannot be before Start Date & Time.");
        }
        Long accountId = getAccountId();
        Long userId = getUserId();

        // Duplicate overlap prevention for same engineer
        List<EngineerException> existingList = (accountId != null)
                ? engineerExceptionRepository.findByAccountIdOrderByStartDateTimeDesc(accountId)
                : engineerExceptionRepository.findAllByOrderByStartDateTimeDesc();
        for (EngineerException other : existingList) {
            if (ex.getId() != null && ex.getId().equals(other.getId())) continue;
            if ("RESOLVED".equalsIgnoreCase(other.getStatus()) || "CANCELLED".equalsIgnoreCase(other.getStatus()) || "EXPIRED".equalsIgnoreCase(other.getStatus())) {
                continue;
            }
            if (Objects.equals(ex.getEngineerId(), other.getEngineerId())) {
                boolean overlaps = !ex.getEndDateTime().isBefore(other.getStartDateTime()) && !ex.getStartDateTime().isAfter(other.getEndDateTime());
                if (overlaps) {
                    throw new IllegalArgumentException("An active/upcoming exception already exists for this engineer in the selected time range (" + other.getExceptionCode() + ").");
                }
            }
        }

        if (ex.getId() != null) {
            EngineerException current = engineerExceptionRepository.findById(ex.getId())
                    .orElseThrow(() -> new IllegalArgumentException("Engineer exception not found: " + ex.getId()));
            if (accountId != null && current.getAccountId() != null && !accountId.equals(current.getAccountId())) {
                throw new IllegalArgumentException("Access denied.");
            }
            ex.setExceptionCode(current.getExceptionCode());
            ex.setAccountId(current.getAccountId());
            ex.setCreatedBy(current.getCreatedBy());
        } else {
            if (ex.getExceptionCode() == null || ex.getExceptionCode().isBlank()) {
                ex.setExceptionCode("ENG-EXC-" + (System.currentTimeMillis() % 1000000));
            }
            if (accountId != null) ex.setAccountId(accountId);
            if (userId != null) ex.setCreatedBy(userId);
        }
        if (ex.getSource() == null || ex.getSource().isBlank()) ex.setSource("MANUAL");
        if (userId != null) ex.setUpdatedBy(userId);
        ex.setStatus(computeEffectiveStatus(ex.getStartDateTime(), ex.getEndDateTime(), ex.getStatus()));
        EngineerException saved = engineerExceptionRepository.save(ex);
        recordHistory("ENGINEER_EXCEPTION", saved.getId(), saved.getEngineerName(), null, saved.getExceptionName(),
                ex.getId() != null ? "UPDATED" : "CREATED",
                saved.getExceptionType() + " (" + saved.getAvailabilityStatus() + ")", accountId);
        return saved;
    }

    @Transactional
    public EngineerException changeEngineerExceptionStatus(Long id, String status) {
        EngineerException ex = engineerExceptionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Engineer exception not found: " + id));
        Long accountId = getAccountId();
        if (accountId != null && ex.getAccountId() != null && !accountId.equals(ex.getAccountId())) {
            throw new IllegalArgumentException("Access denied.");
        }
        ex.setStatus(status.toUpperCase());
        Long userId = getUserId();
        if (userId != null) ex.setUpdatedBy(userId);
        EngineerException saved = engineerExceptionRepository.save(ex);
        recordHistory("ENGINEER_EXCEPTION", saved.getId(), saved.getEngineerName(), null, saved.getExceptionName(),
                status.toUpperCase(), "Status changed to " + status.toUpperCase(), accountId);
        return saved;
    }

    @Transactional
    public void deleteEngineerException(Long id) {
        EngineerException ex = engineerExceptionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Engineer exception not found: " + id));
        Long accountId = getAccountId();
        if (accountId != null && ex.getAccountId() != null && !accountId.equals(ex.getAccountId())) {
            throw new IllegalArgumentException("Access denied.");
        }
        engineerExceptionRepository.deleteById(id);
    }

    // ── KPI Stats ─────────────────────────────────────────────────────────────

    public Map<String, Object> getExceptionStats() {
        List<LocationException> locList = getAllLocationExceptions();
        List<EngineerException> engList = getAllEngineerExceptions();

        long total = locList.size() + engList.size();
        long active = locList.stream().filter(e -> "ACTIVE".equalsIgnoreCase(e.getStatus())).count()
                + engList.stream().filter(e -> "ACTIVE".equalsIgnoreCase(e.getStatus())).count();
        long upcoming = locList.stream().filter(e -> "UPCOMING".equalsIgnoreCase(e.getStatus())).count()
                + engList.stream().filter(e -> "UPCOMING".equalsIgnoreCase(e.getStatus())).count();
        long resolvedCancelled = locList.stream().filter(e -> "RESOLVED".equalsIgnoreCase(e.getStatus()) || "CANCELLED".equalsIgnoreCase(e.getStatus())).count()
                + engList.stream().filter(e -> "RESOLVED".equalsIgnoreCase(e.getStatus()) || "CANCELLED".equalsIgnoreCase(e.getStatus())).count();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalExceptions", total);
        stats.put("activeExceptions", active);
        stats.put("upcomingExceptions", upcoming);
        stats.put("resolvedCancelledExceptions", resolvedCancelled);
        return stats;
    }

    // ── Company Calendar Mappings & History ───────────────────────────────────

    public List<CompanyCalendarMapping> getCompanyMappings(Integer companyId) {
        Long accountId = getAccountId();
        if (companyId != null) {
            return (accountId != null)
                    ? companyMappingRepository.findByCompanyIdAndAccountIdOrderByIdDesc(companyId, accountId)
                    : companyMappingRepository.findByCompanyIdOrderByIdDesc(companyId);
        }
        return (accountId != null)
                ? companyMappingRepository.findByAccountIdOrderByIdDesc(accountId)
                : companyMappingRepository.findAll();
    }

    @Transactional
    public CompanyCalendarMapping saveCompanyMapping(CompanyCalendarMapping mapping) {
        Long accountId = getAccountId();
        Long userId = getUserId();
        if (Boolean.TRUE.equals(mapping.getIsDefault()) && mapping.getCompanyId() != null) {
            List<CompanyCalendarMapping> existing = getCompanyMappings(mapping.getCompanyId());
            for (CompanyCalendarMapping m : existing) {
                if (Boolean.TRUE.equals(m.getIsDefault()) && !Objects.equals(m.getId(), mapping.getId())) {
                    m.setIsDefault(false);
                    companyMappingRepository.save(m);
                }
            }
        }
        if (mapping.getId() == null) {
            if (accountId != null) mapping.setAccountId(accountId);
            if (userId != null) mapping.setCreatedBy(userId);
        }
        if (userId != null) mapping.setUpdatedBy(userId);
        CompanyCalendarMapping saved = companyMappingRepository.save(mapping);
        recordHistory("COMPANY", saved.getCompanyId() != null ? saved.getCompanyId().longValue() : null,
                saved.getCompanyName(), saved.getCalendarId(), saved.getCalendarName(),
                mapping.getId() != null ? "UPDATED" : "ASSIGNED",
                "Applicability: " + saved.getApplicability() + (Boolean.TRUE.equals(saved.getIsDefault()) ? " (Default)" : ""), accountId);
        return saved;
    }

    public List<CalendarAssignmentHistory> getHistory(String entityType, Long entityId) {
        Long accountId = getAccountId();
        if (entityType != null && entityId != null) {
            return (accountId != null)
                    ? historyRepository.findByEntityTypeAndEntityIdAndAccountIdOrderByPerformedAtDesc(entityType, entityId, accountId)
                    : historyRepository.findByEntityTypeAndEntityIdOrderByPerformedAtDesc(entityType, entityId);
        }
        return (accountId != null)
                ? historyRepository.findByAccountIdOrderByPerformedAtDesc(accountId)
                : historyRepository.findAll().stream()
                    .sorted(Comparator.comparing(CalendarAssignmentHistory::getPerformedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                    .collect(Collectors.toList());
    }
}
