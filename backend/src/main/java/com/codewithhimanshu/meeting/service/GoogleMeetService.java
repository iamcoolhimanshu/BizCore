package com.codewithhimanshu.meeting.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.codewithhimanshu.meeting.entity.VideoMeeting_t;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

/**
 * Google Meet Integration via Google Calendar API
 *
 * SETUP STEPS (one-time):
 * 1. Go to https://console.cloud.google.com/
 * 2. Create project → Enable "Google Calendar API"
 * 3. Create OAuth 2.0 credentials (Web Application)
 *    - Authorized redirect URI: http://localhost:8080/video-meeting/google/callback
 * 4. Add in application.properties:
 *    google.client.id=YOUR_CLIENT_ID
 *    google.client.secret=YOUR_CLIENT_SECRET
 *    google.redirect.uri=http://localhost:8080/video-meeting/google/callback
 *
 * FLOW:
 * Step 1: User clicks "Connect Google" → redirects to Google OAuth
 * Step 2: Google redirects back with ?code=xxx → we exchange for access_token
 * Step 3: On meeting create with platform=Google Meet → we call Calendar API
 * Step 4: Calendar API returns Meet link (hangoutLink) → saved in DB
 */
@Service
public class GoogleMeetService {

    @Value("${google.client.id:}")
    private String clientId;

    @Value("${google.client.secret:}")
    private String clientSecret;

    @Value("${google.redirect.uri:http://localhost:8080/video-meeting/google/callback}")
    private String redirectUri;

    private static final String GOOGLE_AUTH_URL    = "https://accounts.google.com/o/oauth2/v2/auth";
    private static final String GOOGLE_TOKEN_URL   = "https://oauth2.googleapis.com/token";
    private static final String CALENDAR_API_BASE  = "https://www.googleapis.com/calendar/v3";

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper mapper       = new ObjectMapper();


    private String storedAccessToken  = null;
    private String storedRefreshToken = null;
    private Long   tokenExpiresAt     = null;

 
    public String buildAuthorizationUrl() {
        return GOOGLE_AUTH_URL
            + "?client_id="    + clientId
            + "&redirect_uri=" + redirectUri
            + "&response_type=code"
            + "&scope="        + "https://www.googleapis.com/auth/calendar"
                               + "%20https://www.googleapis.com/auth/calendar.events"
            + "&access_type=offline"
            + "&prompt=consent";
    }

    public Map<String, String> exchangeCodeForTokens(String code) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        String body = "code="          + code
                    + "&client_id="    + clientId
                    + "&client_secret=" + clientSecret
                    + "&redirect_uri=" + redirectUri
                    + "&grant_type=authorization_code";

        HttpEntity<String> request = new HttpEntity<>(body, headers);
        ResponseEntity<String> response = restTemplate.postForEntity(GOOGLE_TOKEN_URL, request, String.class);

        try {
            JsonNode json = mapper.readTree(response.getBody());
            storedAccessToken  = json.get("access_token").asText();
            storedRefreshToken = json.has("refresh_token") ? json.get("refresh_token").asText() : storedRefreshToken;
            int expiresIn      = json.get("expires_in").asInt(3600);
            tokenExpiresAt     = System.currentTimeMillis() + (expiresIn * 1000L);

            Map<String, String> result = new HashMap<>();
            result.put("access_token",  storedAccessToken);
            result.put("refresh_token", storedRefreshToken);
            result.put("status", "connected");
            return result;
        } catch (Exception e) {
            throw new RuntimeException("Failed to exchange Google auth code: " + e.getMessage());
        }
    }

    private String getValidAccessToken() {
        if (storedAccessToken == null) {
            throw new RuntimeException("Google account not connected. Please authorize first.");
        }

        if (tokenExpiresAt != null && System.currentTimeMillis() > tokenExpiresAt - 60_000L) {
            refreshAccessToken();
        }
        return storedAccessToken;
    }

    private void refreshAccessToken() {
        if (storedRefreshToken == null) {
            throw new RuntimeException("No refresh token. Please reconnect Google account.");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        String body = "client_id="     + clientId
                    + "&client_secret=" + clientSecret
                    + "&refresh_token=" + storedRefreshToken
                    + "&grant_type=refresh_token";

        HttpEntity<String> request = new HttpEntity<>(body, headers);
        try {
            ResponseEntity<String> response = restTemplate.postForEntity(GOOGLE_TOKEN_URL, request, String.class);
            JsonNode json = mapper.readTree(response.getBody());
            storedAccessToken = json.get("access_token").asText();
            int expiresIn     = json.get("expires_in").asInt(3600);
            tokenExpiresAt    = System.currentTimeMillis() + (expiresIn * 1000L);
        } catch (Exception e) {
            throw new RuntimeException("Token refresh failed: " + e.getMessage());
        }
    }

    public Map<String, String> createMeetEvent(VideoMeeting_t meeting) {
        String accessToken = getValidAccessToken();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(accessToken);

        ObjectNode event = mapper.createObjectNode();
        event.put("summary", meeting.getMeetingTitle());
        event.put("description", buildDescription(meeting));

     
        ObjectNode start = mapper.createObjectNode();
        String startIso = formatDateTime(meeting.getStartTime(), meeting.getTimeZone());
        start.put("dateTime", startIso);
        start.put("timeZone", meeting.getTimeZone() != null ? meeting.getTimeZone() : "Asia/Kolkata");
        event.set("start", start);

     
        ObjectNode end = mapper.createObjectNode();
        String endIso;
        if (meeting.getEndTime() != null) {
            endIso = formatDateTime(meeting.getEndTime(), meeting.getTimeZone());
        } else {
       
            LocalDateTime endTime = meeting.getStartTime() != null
                ? meeting.getStartTime().plusMinutes(meeting.getPlannedDurationMinutes() != null ? meeting.getPlannedDurationMinutes() : 60)
                : LocalDateTime.now().plusHours(1);
            endIso = formatDateTime(endTime, meeting.getTimeZone());
        }
        end.put("dateTime", endIso);
        end.put("timeZone", meeting.getTimeZone() != null ? meeting.getTimeZone() : "Asia/Kolkata");
        event.set("end", end);

  
        ArrayNode attendees = mapper.createArrayNode();
        if (meeting.getPrimaryParticipantEmail() != null && !meeting.getPrimaryParticipantEmail().isBlank()) {
            ObjectNode attendee = mapper.createObjectNode();
            attendee.put("email",        meeting.getPrimaryParticipantEmail());
            attendee.put("displayName",  meeting.getPrimaryParticipantName() != null ? meeting.getPrimaryParticipantName() : "");
            attendees.add(attendee);
        }
        if (meeting.getOrganizerEmail() != null && !meeting.getOrganizerEmail().isBlank()) {
            ObjectNode organizer = mapper.createObjectNode();
            organizer.put("email", meeting.getOrganizerEmail());
            attendees.add(organizer);
        }
        event.set("attendees", attendees);

       
        ObjectNode conferenceData = mapper.createObjectNode();
        ObjectNode createRequest  = mapper.createObjectNode();
        createRequest.put("requestId", "meet-" + System.currentTimeMillis());
        ObjectNode conferenceSolutionKey = mapper.createObjectNode();
        conferenceSolutionKey.put("type", "hangoutsMeet");
        createRequest.set("conferenceSolutionKey", conferenceSolutionKey);
        conferenceData.set("createRequest", createRequest);
        event.set("conferenceData", conferenceData);

        if (meeting.getReminderMinutes() != null && meeting.getReminderMinutes() > 0) {
            ObjectNode reminders = mapper.createObjectNode();
            reminders.put("useDefault", false);
            ArrayNode overrides = mapper.createArrayNode();
            ObjectNode emailReminder = mapper.createObjectNode();
            emailReminder.put("method", "email");
            emailReminder.put("minutes", meeting.getReminderMinutes());
            ObjectNode popupReminder = mapper.createObjectNode();
            popupReminder.put("method", "popup");
            popupReminder.put("minutes", Math.min(meeting.getReminderMinutes(), 30));
            overrides.add(emailReminder);
            overrides.add(popupReminder);
            reminders.set("overrides", overrides);
            event.set("reminders", reminders);
        }

        HttpEntity<String> request;
        try {
            request = new HttpEntity<>(mapper.writeValueAsString(event), headers);
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize event: " + e.getMessage());
        }

   
        String url = CALENDAR_API_BASE + "/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all";

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);
            JsonNode result = mapper.readTree(response.getBody());
            return extractMeetDetails(result);
        } catch (Exception e) {
            throw new RuntimeException("Google Calendar API error: " + e.getMessage());
        }
    }


    public Map<String, String> updateMeetEvent(String googleEventId, VideoMeeting_t meeting) {
        String accessToken = getValidAccessToken();

      
        HttpHeaders getHeaders = new HttpHeaders();
        getHeaders.setBearerAuth(accessToken);
        HttpEntity<Void> getRequest = new HttpEntity<>(getHeaders);

        String getUrl = CALENDAR_API_BASE + "/calendars/primary/events/" + googleEventId;
        ResponseEntity<String> getResponse = restTemplate.exchange(getUrl, HttpMethod.GET, getRequest, String.class);

        HttpHeaders patchHeaders = new HttpHeaders();
        patchHeaders.setContentType(MediaType.APPLICATION_JSON);
        patchHeaders.setBearerAuth(accessToken);

        ObjectNode patch = mapper.createObjectNode();
        patch.put("summary", meeting.getMeetingTitle());
        patch.put("description", buildDescription(meeting));

        if (meeting.getStartTime() != null) {
            ObjectNode start = mapper.createObjectNode();
            start.put("dateTime", formatDateTime(meeting.getStartTime(), meeting.getTimeZone()));
            start.put("timeZone", meeting.getTimeZone() != null ? meeting.getTimeZone() : "Asia/Kolkata");
            patch.set("start", start);
        }
        if (meeting.getEndTime() != null) {
            ObjectNode end = mapper.createObjectNode();
            end.put("dateTime", formatDateTime(meeting.getEndTime(), meeting.getTimeZone()));
            end.put("timeZone", meeting.getTimeZone() != null ? meeting.getTimeZone() : "Asia/Kolkata");
            patch.set("end", end);
        }

        String patchUrl = CALENDAR_API_BASE + "/calendars/primary/events/" + googleEventId + "?conferenceDataVersion=1&sendUpdates=all";
        try {
            HttpEntity<String> patchRequest = new HttpEntity<>(mapper.writeValueAsString(patch), patchHeaders);
            ResponseEntity<String> response = restTemplate.exchange(patchUrl, HttpMethod.PATCH, patchRequest, String.class);
            JsonNode result = mapper.readTree(response.getBody());
            return extractMeetDetails(result);
        } catch (Exception e) {
            throw new RuntimeException("Google Calendar update error: " + e.getMessage());
        }
    }

    public void deleteMeetEvent(String googleEventId) {
        if (googleEventId == null || googleEventId.isBlank()) return;

        String accessToken = getValidAccessToken();
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);

        String url = CALENDAR_API_BASE + "/calendars/primary/events/" + googleEventId + "?sendUpdates=all";
        try {
            restTemplate.exchange(url, HttpMethod.DELETE, new HttpEntity<>(headers), Void.class);
        } catch (Exception e) {
           
            System.err.println("Warning: Could not delete Google Calendar event: " + e.getMessage());
        }
    }

    public Map<String, Object> getConnectionStatus() {
        Map<String, Object> status = new HashMap<>();
        boolean connected = storedAccessToken != null;
        status.put("connected", connected);
        status.put("clientIdConfigured", clientId != null && !clientId.isBlank());
        if (connected && tokenExpiresAt != null) {
            status.put("tokenExpiresAt", tokenExpiresAt);
            status.put("tokenValid", System.currentTimeMillis() < tokenExpiresAt);
        }
        return status;
    }


    public void disconnect() {
        if (storedAccessToken != null) {
            try {
                restTemplate.getForEntity(
                    "https://oauth2.googleapis.com/revoke?token=" + storedAccessToken,
                    String.class
                );
            } catch (Exception ignored) {}
        }
        storedAccessToken  = null;
        storedRefreshToken = null;
        tokenExpiresAt     = null;
    }


    private Map<String, String> extractMeetDetails(JsonNode eventJson) {
        Map<String, String> details = new HashMap<>();
        details.put("googleEventId", eventJson.path("id").asText(""));
        details.put("htmlLink",      eventJson.path("htmlLink").asText(""));

   
        String meetLink = eventJson.path("hangoutLink").asText("");

    
        if (meetLink.isBlank()) {
            JsonNode entryPoints = eventJson.path("conferenceData").path("entryPoints");
            if (entryPoints.isArray()) {
                for (JsonNode ep : entryPoints) {
                    if ("video".equals(ep.path("entryPointType").asText())) {
                        meetLink = ep.path("uri").asText("");
                        break;
                    }
                }
            }
        }

        details.put("meetLink", meetLink);
        details.put("conferenceId", eventJson.path("conferenceData").path("conferenceId").asText(""));
        return details;
    }

    private String formatDateTime(LocalDateTime dt, String timeZone) {
        if (dt == null) dt = LocalDateTime.now().plusHours(1);
        ZoneId zone = ZoneId.of(timeZone != null ? timeZone : "Asia/Kolkata");
        ZonedDateTime zdt = dt.atZone(zone);
        return DateTimeFormatter.ISO_OFFSET_DATE_TIME.format(zdt);
    }

    private String buildDescription(VideoMeeting_t m) {
        StringBuilder sb = new StringBuilder();
        if (m.getPurpose()    != null) sb.append("Purpose: ")  .append(m.getPurpose())    .append("\n\n");
        if (m.getAgenda()     != null) sb.append("Agenda:\n")  .append(m.getAgenda())     .append("\n\n");
        if (m.getDescription()!= null) sb.append(m.getDescription());
        return sb.toString().trim();
    }
}