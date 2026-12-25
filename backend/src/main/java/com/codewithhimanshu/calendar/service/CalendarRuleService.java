package com.codewithhimanshu.calendar.service;

import com.codewithhimanshu.calendar.entity.Holiday;
import com.codewithhimanshu.calendar.entity.RuleExecutionLog;
import com.codewithhimanshu.calendar.entity.SendingRule;
import com.codewithhimanshu.calendar.repository.HolidayRepository;
import com.codewithhimanshu.calendar.repository.RuleExecutionLogRepository;
import com.codewithhimanshu.calendar.repository.SendingRuleRepository;
import com.codewithhimanshu.timezone.service.TimezoneService;
import com.codewithhimanshu.users.service1.AppUserServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CalendarRuleService {

    private final HolidayRepository holidayRepository;
    private final SendingRuleRepository sendingRuleRepository;
    private final RuleExecutionLogRepository ruleExecutionLogRepository;
    private final AppUserServiceImpl appUserService;
    private final TimezoneService timezoneService;

    private static final int MAX_LOOKAHEAD_DAYS = 30;           // safety cap for next-valid-time loop

    // ── Holiday CRUD ──────────────────────────────────────────────────────────

    private Long getCurrentUserId() {
        try {
            return appUserService.getLoggedInUserId();
        } catch (Exception e) {
            return null;
        }
    }

    private Long getCurrentAccountId() {
        try {
            return appUserService.getLoggedInUserAccountId();
        } catch (Exception e) {
            return null;
        }
    }

    public Holiday saveHoliday(Holiday holiday) {
        normalizeHolidayDatesAndTimezone(holiday);
        Long accountId = getCurrentAccountId();
        Long userId = getCurrentUserId();
        if (accountId != null) {
            List<Holiday> existing = holidayRepository.findByAccountId(accountId);
            for (Holiday other : existing) {
                if (holiday.getId() != null && holiday.getId().equals(other.getId())) continue;
                LocalDate oStart = other.getStartDate() != null ? other.getStartDate() : other.getHolidayDate();
                LocalDate oEnd = other.getEndDate() != null ? other.getEndDate() : oStart;
                boolean sameCompany = java.util.Objects.equals(holiday.getCompanyId(), other.getCompanyId());
                boolean sameLoc = java.util.Objects.equals(holiday.getLocationId(), other.getLocationId());
                boolean sameName = holiday.getName() != null && holiday.getName().equalsIgnoreCase(other.getName());
                boolean overlaps = oStart != null && oEnd != null
                        && !holiday.getEndDate().isBefore(oStart)
                        && !holiday.getStartDate().isAfter(oEnd);
                if (sameCompany && sameLoc && overlaps && (sameName || java.util.Objects.equals(holiday.getCalendarName(), other.getCalendarName()))) {
                    if (sameName) {
                        throw new IllegalArgumentException("Duplicate/overlapping holiday '" + holiday.getName() + "' already exists in this date range.");
                    }
                }
            }
            holiday.setAccountId(accountId);
        }
        if (holiday.getHolidayCode() == null || holiday.getHolidayCode().isBlank()) {
            int yr = holiday.getCalendarYear() != null ? holiday.getCalendarYear() : holiday.getStartDate().getYear();
            holiday.setHolidayCode("HOL-" + yr + "-" + (System.currentTimeMillis() % 100000));
        }
        if (userId != null) {
            holiday.setCreatedBy(userId);
            holiday.setUpdatedBy(userId);
        }
        return holidayRepository.save(holiday);
    }

    public List<Holiday> importHolidays(List<Holiday> holidays) {
        List<Holiday> saved = new java.util.ArrayList<>();
        if (holidays == null) return saved;
        for (Holiday h : holidays) {
            saved.add(saveHoliday(h));
        }
        return saved;
    }

    public List<Holiday> getAllHolidays() {
        Long accountId = getCurrentAccountId();
        List<Holiday> list = (accountId == null)
                ? holidayRepository.findAll()
                : holidayRepository.findByAccountId(accountId);
        String fallbackTz = timezoneService.getEffectiveTimezoneId();
        for (Holiday h : list) {
            if (h.getStartDate() == null) h.setStartDate(h.getHolidayDate());
            if (h.getEndDate() == null) h.setEndDate(h.getStartDate());
            if (h.getResolvedTimezone() == null || h.getResolvedTimezone().isBlank()) {
                h.setResolvedTimezone(fallbackTz);
            }
        }
        return list;
    }

    public Holiday getHolidayById(Integer id) {
        Holiday h = holidayRepository.findById(id).orElse(null);
        Long accountId = getCurrentAccountId();
        if (h != null && accountId != null && h.getAccountId() != null && !accountId.equals(h.getAccountId())) {
            throw new IllegalArgumentException("Access denied to holiday: " + id);
        }
        return h;
    }

    public Holiday updateHoliday(Integer id, Holiday data) {
        Holiday existing = holidayRepository.findById(id).orElseThrow();
        Long accountId = getCurrentAccountId();
        if (accountId != null && existing.getAccountId() != null && !accountId.equals(existing.getAccountId())) {
            throw new IllegalArgumentException("Access denied to holiday: " + id);
        }
        if (data.getName() != null)               existing.setName(data.getName());
        if (data.getCompanyId() != null)          existing.setCompanyId(data.getCompanyId());
        if (data.getCompanyName() != null)        existing.setCompanyName(data.getCompanyName());
        if (data.getCalendarId() != null)         existing.setCalendarId(data.getCalendarId());
        if (data.getCalendarName() != null)       existing.setCalendarName(data.getCalendarName());
        if (data.getCalendarYear() != null)       existing.setCalendarYear(data.getCalendarYear());
        if (data.getHolidayDate() != null)        existing.setHolidayDate(data.getHolidayDate());
        if (data.getStartDate() != null)          existing.setStartDate(data.getStartDate());
        if (data.getEndDate() != null)            existing.setEndDate(data.getEndDate());
        if (data.getDayDurationType() != null)    existing.setDayDurationType(data.getDayDurationType());
        if (data.getHalfDaySession() != null)     existing.setHalfDaySession(data.getHalfDaySession());
        if (data.getHolidayType() != null)        existing.setHolidayType(data.getHolidayType());
        if (data.getCountry() != null)            existing.setCountry(data.getCountry());
        if (data.getState() != null)              existing.setState(data.getState());
        if (data.getCity() != null)               existing.setCity(data.getCity());
        if (data.getBranch() != null)             existing.setBranch(data.getBranch());
        if (data.getDepartment() != null)         existing.setDepartment(data.getDepartment());
        if (data.getLocationId() != null || data.getApplicableLocation() != null) {
            existing.setLocationId(data.getLocationId());
            existing.setApplicableLocation(data.getApplicableLocation());
        }
        if (data.getRecurrence() != null)         existing.setRecurrence(data.getRecurrence());
        if (data.getEffectiveStatus() != null)    existing.setEffectiveStatus(data.getEffectiveStatus());
        if (data.getStatus() != null)             existing.setStatus(data.getStatus());
        if (data.getDescription() != null)        existing.setDescription(data.getDescription());
        Long userId = getCurrentUserId();
        if (userId != null) existing.setUpdatedBy(userId);
        normalizeHolidayDatesAndTimezone(existing);
        return holidayRepository.save(existing);
    }

    private void normalizeHolidayDatesAndTimezone(Holiday holiday) {
        if (holiday.getStartDate() == null && holiday.getHolidayDate() != null) {
            holiday.setStartDate(holiday.getHolidayDate());
        }
        if (holiday.getHolidayDate() == null && holiday.getStartDate() != null) {
            holiday.setHolidayDate(holiday.getStartDate());
        }
        if (holiday.getEndDate() == null && holiday.getStartDate() != null) {
            holiday.setEndDate(holiday.getStartDate());
        }
        if (holiday.getStartDate() != null && holiday.getEndDate() != null
                && holiday.getEndDate().isBefore(holiday.getStartDate())) {
            throw new IllegalArgumentException("End Date cannot be before Start Date.");
        }
        if (holiday.getHolidayType() == null || holiday.getHolidayType().isBlank()) {
            holiday.setHolidayType("PUBLIC");
        }
        if (holiday.getRecurrence() == null || holiday.getRecurrence().isBlank()) {
            holiday.setRecurrence("NONE");
        }
        if (holiday.getStatus() == null || holiday.getStatus().isBlank()) {
            holiday.setStatus("ACTIVE");
        }
        Map<String, Object> tzInfo = getResolvedTimezoneInfo(holiday.getLocationId());
        holiday.setResolvedTimezone((String) tzInfo.get("timezone"));
        if (holiday.getLocationId() != null && tzInfo.get("locationName") != null) {
            holiday.setApplicableLocation((String) tzInfo.get("locationName"));
        } else if (holiday.getApplicableLocation() == null || holiday.getApplicableLocation().isBlank()) {
            holiday.setApplicableLocation("ALL");
        }
    }

    public Map<String, Object> getResolvedTimezoneInfo(Long locationId) {
        String source = "GLOBAL";
        String locationName = null;
        String locationTz = null;
        String resolved = (locationTz != null) ? locationTz : timezoneService.getEffectiveTimezoneId();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("timezone", resolved);
        result.put("source", source);
        if (locationName != null) {
            result.put("locationName", locationName);
        }
        return result;
    }

    public void deleteHoliday(Integer id) {
        Holiday existing = getHolidayById(id);
        if (existing != null) {
            holidayRepository.deleteById(id);
        }
    }

    // ── SendingRule CRUD ──────────────────────────────────────────────────────

    public SendingRule saveRule(SendingRule rule) {
        Long accountId = getCurrentAccountId();
        Long userId = getCurrentUserId();
        if (accountId != null) rule.setAccountId(accountId);
        if (userId != null) {
            rule.setCreatedBy(userId);
            rule.setUpdatedBy(userId);
        }
        if (rule.getRuleCode() == null || rule.getRuleCode().isBlank()) {
            String ch = rule.getChannel() != null ? rule.getChannel().toUpperCase() : "ALL";
            rule.setRuleCode("SR-" + ch + "-" + (System.currentTimeMillis() % 100000));
        }
        if (rule.getRuleName() == null || rule.getRuleName().isBlank()) {
            rule.setRuleName((rule.getChannel() != null ? rule.getChannel() : "ALL") + " Sending Policy");
        }
        if (rule.getTimezoneSource() == null || rule.getTimezoneSource().isBlank()) {
            rule.setTimezoneSource("GLOBAL");
        }
        if (rule.getHolidayBehaviour() == null || rule.getHolidayBehaviour().isBlank()) {
            rule.setHolidayBehaviour("BLOCK");
        }
        String validTz = timezoneService.extractValidZoneId(rule.getDefaultTimezone());
        rule.setDefaultTimezone(validTz != null ? validTz : timezoneService.getEffectiveTimezoneId());
        return sendingRuleRepository.save(rule);
    }

    public List<SendingRule> getAllRules() {
        Long accountId = getCurrentAccountId();
        if (accountId == null) return sendingRuleRepository.findAll();
        return sendingRuleRepository.findByAccountId(accountId);
    }

    public SendingRule getRuleById(Integer id) {
        SendingRule r = sendingRuleRepository.findById(id).orElse(null);
        Long accountId = getCurrentAccountId();
        if (r != null && accountId != null && r.getAccountId() != null && !accountId.equals(r.getAccountId())) {
            throw new IllegalArgumentException("Access denied to rule: " + id);
        }
        return r;
    }

    public SendingRule updateRule(Integer id, SendingRule data) {
        SendingRule existing = sendingRuleRepository.findById(id).orElseThrow();
        Long accountId = getCurrentAccountId();
        if (accountId != null && existing.getAccountId() != null && !accountId.equals(existing.getAccountId())) {
            throw new IllegalArgumentException("Access denied to rule: " + id);
        }
        if (data.getRuleName() != null)         existing.setRuleName(data.getRuleName());
        if (data.getChannel() != null)          existing.setChannel(data.getChannel());
        if (data.getAllowedStartTime() != null)  existing.setAllowedStartTime(data.getAllowedStartTime());
        if (data.getAllowedEndTime() != null)    existing.setAllowedEndTime(data.getAllowedEndTime());
        if (data.getAllowedDays() != null)      existing.setAllowedDays(data.getAllowedDays());
        if (data.getRestrictedDays() != null)   existing.setRestrictedDays(data.getRestrictedDays());
        if (data.getTimezoneSource() != null)   existing.setTimezoneSource(data.getTimezoneSource());
        if (data.getDefaultTimezone() != null)  existing.setDefaultTimezone(data.getDefaultTimezone());
        if (data.getHolidayBehaviour() != null) existing.setHolidayBehaviour(data.getHolidayBehaviour());
        if (data.getEffectiveFrom() != null)    existing.setEffectiveFrom(data.getEffectiveFrom());
        if (data.getEffectiveTo() != null)      existing.setEffectiveTo(data.getEffectiveTo());
        if (data.getCompanyId() != null)        existing.setCompanyId(data.getCompanyId());
        if (data.getLocationId() != null)       existing.setLocationId(data.getLocationId());
        if (data.getActive() != null)           existing.setActive(data.getActive());
        Long userId = getCurrentUserId();
        if (userId != null) existing.setUpdatedBy(userId);
        return sendingRuleRepository.save(existing);
    }

    public void deleteRule(Integer id) {
        SendingRule existing = getRuleById(id);
        if (existing != null) {
            sendingRuleRepository.deleteById(id);
        }
    }

    // ── Core Compliance Check ────────────────────────────────────────────────

    /**
     * Returns true if a message CAN be sent right now for this channel + timezone.
     * Used by Email and WhatsApp automation BEFORE dispatching any message.
     *
     * Checks (in order):
     *   1. Today is a configured holiday
     *   2. Current day of week is in the restricted days list
     *   3. Current local time is within the allowed sending window
     */
    public boolean isAllowedToSend(String channel, String recipientTimezone) {
        Long accountId = appUserService.getLoggedInUserAccountId();
        SendingRule rule = resolveRule(channel, accountId);
        String timezone  = resolveTimezone(recipientTimezone, rule);
        ZonedDateTime recipientNow = ZonedDateTime.now(ZoneId.of(timezone));

        // 1. Holiday check
        LocalDate today = recipientNow.toLocalDate();
        if (accountId != null && holidayRepository.existsActiveHolidayOnDate(today, accountId)) {
            return false;
        }

        if (rule == null) return true; // no rule configured → allow

        // 2. Restricted day check
        DayOfWeek day = recipientNow.getDayOfWeek();
        if (rule.getRestrictedDays() != null) {
            boolean restricted = Arrays.stream(rule.getRestrictedDays().split(","))
                .map(String::trim)
                .anyMatch(d -> d.equalsIgnoreCase(day.name()));
            if (restricted) return false;
        }

        // 3. Time window check (supports overnight windows where endTime <= startTime)
        if (rule.getAllowedStartTime() != null && rule.getAllowedEndTime() != null) {
            LocalTime now       = recipientNow.toLocalTime();
            LocalTime startTime = LocalTime.parse(rule.getAllowedStartTime(), DateTimeFormatter.ofPattern("HH:mm"));
            LocalTime endTime   = LocalTime.parse(rule.getAllowedEndTime(),   DateTimeFormatter.ofPattern("HH:mm"));
            boolean inWindow = !endTime.isBefore(startTime)
                    ? (!now.isBefore(startTime) && !now.isAfter(endTime))
                    : (!now.isBefore(startTime) || !now.isAfter(endTime));
            if (!inWindow) return false;
        }

        return true;
    }

    public Map<String, Object> checkSendDetailed(String channel, Integer companyId, Long locationId,
                                                 String timezone, String testDateTime) {
        Long accountId = getCurrentAccountId();
        SendingRule rule = resolveRule(channel, accountId);

        String resolvedTz = timezoneService.extractValidZoneId(timezone);
        if (resolvedTz == null && locationId != null) {
            resolvedTz = (String) getResolvedTimezoneInfo(locationId).get("timezone");
        }
        if (resolvedTz == null) {
            resolvedTz = resolveTimezone(timezone, rule);
        }

        ZoneId zoneId = ZoneId.of(resolvedTz);
        ZonedDateTime checkZdt;
        if (testDateTime != null && !testDateTime.isBlank()) {
            LocalDateTime parsed = LocalDateTime.parse(testDateTime.trim());
            checkZdt = parsed.atZone(zoneId);
        } else {
            checkZdt = ZonedDateTime.now(zoneId);
        }

        LocalDate checkDate = checkZdt.toLocalDate();
        LocalTime checkTime = checkZdt.toLocalTime();
        DayOfWeek dow = checkZdt.getDayOfWeek();

        boolean isHoliday = accountId != null && holidayRepository.existsActiveHolidayOnDate(checkDate, accountId);
        String holidayBehaviour = (rule != null && rule.getHolidayBehaviour() != null) ? rule.getHolidayBehaviour() : "BLOCK";

        boolean isRestrictedDay = false;
        if (rule != null && rule.getRestrictedDays() != null && !rule.getRestrictedDays().isBlank()) {
            isRestrictedDay = Arrays.stream(rule.getRestrictedDays().split(","))
                    .map(String::trim)
                    .anyMatch(d -> d.equalsIgnoreCase(dow.name()));
        }

        boolean inWindow = true;
        if (rule != null && rule.getAllowedStartTime() != null && rule.getAllowedEndTime() != null) {
            LocalTime start = LocalTime.parse(rule.getAllowedStartTime(), DateTimeFormatter.ofPattern("HH:mm"));
            LocalTime end = LocalTime.parse(rule.getAllowedEndTime(), DateTimeFormatter.ofPattern("HH:mm"));
            inWindow = !end.isBefore(start)
                    ? (!checkTime.isBefore(start) && !checkTime.isAfter(end))
                    : (!checkTime.isBefore(start) || !checkTime.isAfter(end));
        }

        boolean allowed = true;
        String reason = "Within allowed sending window and working day.";
        if (isHoliday && "BLOCK".equalsIgnoreCase(holidayBehaviour)) {
            allowed = false;
            reason = "Blocked: " + checkDate + " is a configured holiday.";
        } else if (isRestrictedDay) {
            allowed = false;
            reason = "Blocked: " + dow.name() + " is a restricted day for " + channel + ".";
        } else if (!inWindow) {
            allowed = false;
            reason = "Blocked: " + checkTime.format(DateTimeFormatter.ofPattern("HH:mm"))
                    + " is outside allowed window (" + rule.getAllowedStartTime() + " - " + rule.getAllowedEndTime() + ").";
        }

        Map<String, Object> res = new java.util.LinkedHashMap<>();
        res.put("resolvedTimezone", resolvedTz);
        res.put("localDateTime", checkZdt.toLocalDateTime().toString());
        res.put("holidayStatus", isHoliday ? "HOLIDAY (" + holidayBehaviour + ")" : "NON_HOLIDAY");
        res.put("workingDayStatus", isRestrictedDay ? "RESTRICTED (" + dow.name() + ")" : "WORKING_DAY (" + dow.name() + ")");
        res.put("applicableRule", rule != null ? (rule.getRuleName() != null ? rule.getRuleName() : rule.getChannel()) : "NONE (Default Allow)");
        res.put("sendingWindowStatus", inWindow ? "INSIDE_WINDOW" : "OUTSIDE_WINDOW");
        res.put("allowed", allowed);
        res.put("decision", allowed ? "Allowed" : "Blocked");
        res.put("reason", reason);
        res.put("nextValidTime", nextValidSendTime(channel, resolvedTz).toString());
        return res;
    }

    /**
     * Returns the next valid LocalDateTime to send a message.
     *
     * FIX: Previously just returned "tomorrow at 6am" regardless of whether
     * tomorrow is also a holiday/restricted day. Now loops forward day-by-day
     * until a valid slot is found (up to MAX_LOOKAHEAD_DAYS).
     *
     * @param channel           EMAIL / WHATSAPP / ALL
     * @param recipientTimezone IANA timezone string e.g. "Asia/Kolkata"
     * @param recipientEmail    for logging purposes
     */
    public LocalDateTime nextValidSendTime(String channel, String recipientTimezone, String recipientEmail) {
        if (isAllowedToSend(channel, recipientTimezone)) {
            return LocalDateTime.now();
        }

        Long accountId = appUserService.getLoggedInUserAccountId();
        SendingRule rule = resolveRule(channel, accountId);
        String timezone  = resolveTimezone(recipientTimezone, rule);
        ZoneId zoneId    = ZoneId.of(timezone);

        // Determine the start-of-window time for each candidate day
        LocalTime windowStart = LocalTime.of(6, 0); // default
        if (rule != null && rule.getAllowedStartTime() != null) {
            windowStart = LocalTime.parse(rule.getAllowedStartTime(), DateTimeFormatter.ofPattern("HH:mm"));
        }

        LocalDate candidateDate = ZonedDateTime.now(zoneId).toLocalDate().plusDays(1);
        LocalDateTime originalTime = LocalDateTime.now();
        String adjustReason = "OUTSIDE_WINDOW";

        for (int i = 0; i < MAX_LOOKAHEAD_DAYS; i++) {
            // Skip holidays
            if (accountId != null && holidayRepository.existsActiveHolidayOnDate(candidateDate, accountId)) {
                adjustReason = "HOLIDAY";
                candidateDate = candidateDate.plusDays(1);
                continue;
            }

            // Skip restricted days
            if (rule != null && rule.getRestrictedDays() != null) {
                DayOfWeek candidateDay = candidateDate.getDayOfWeek();
                boolean restricted = Arrays.stream(rule.getRestrictedDays().split(","))
                    .map(String::trim)
                    .anyMatch(d -> d.equalsIgnoreCase(candidateDay.name()));
                if (restricted) {
                    adjustReason = "RESTRICTED_DAY";
                    candidateDate = candidateDate.plusDays(1);
                    continue;
                }
            }

            // This date is valid — schedule at window start
            LocalDateTime adjustedTime = LocalDateTime.of(candidateDate, windowStart);

            // Log the deferral
            saveRuleExecutionLog(channel, originalTime, adjustedTime, adjustReason, recipientEmail, timezone, accountId);

            return adjustedTime;
        }

        // Fallback: if we can't find a valid slot in 30 days, use tomorrow (should not happen in practice)
        return LocalDateTime.now().plusDays(1).with(windowStart);
    }

    /** Overload for backward-compatibility (no email param) */
    public LocalDateTime nextValidSendTime(String channel, String recipientTimezone) {
        return nextValidSendTime(channel, recipientTimezone, null);
    }

    // ── Rule Execution Log ────────────────────────────────────────────────────

    public List<RuleExecutionLog> getExecutionLogs() {
        Long accountId = appUserService.getLoggedInUserAccountId();
        if (accountId == null) return ruleExecutionLogRepository.findAll();
        return ruleExecutionLogRepository.findByAccountIdOrderByTimestampDesc(accountId);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private SendingRule resolveRule(String channel, Long accountId) {
        if (accountId == null) return null;
        return sendingRuleRepository.findByChannelAndAccountId(channel, accountId)
            .orElse(sendingRuleRepository.findByChannelAndAccountId("ALL", accountId).orElse(null));
    }

    private String resolveTimezone(String recipientTimezone, SendingRule rule) {
        String recipientTz = timezoneService.extractValidZoneId(recipientTimezone);
        if (recipientTz != null) return recipientTz;
        if (rule != null) {
            String ruleTz = timezoneService.extractValidZoneId(rule.getDefaultTimezone());
            if (ruleTz != null) return ruleTz;
        }
        return timezoneService.getEffectiveTimezoneId();
    }

    private void saveRuleExecutionLog(String eventType, LocalDateTime scheduled,
                                      LocalDateTime adjusted, String reason,
                                      String recipientEmail, String timezone, Long accountId) {
        try {
            RuleExecutionLog log = new RuleExecutionLog();
            log.setEventType(eventType);
            log.setScheduledTime(scheduled);
            log.setAdjustedTime(adjusted);
            log.setReason(reason);
            log.setRecipientEmail(recipientEmail);
            log.setTimezone(timezone);
            if (accountId != null) log.setAccountId(accountId);
            ruleExecutionLogRepository.save(log);
        } catch (Exception ex) {
         
            System.err.println("[CalendarRuleService] Failed to save rule execution log: " + ex.getMessage());
        }
    }
}