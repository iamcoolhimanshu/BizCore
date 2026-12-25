package com.codewithhimanshu.meeting.service;

import com.codewithhimanshu.meeting.entity.VideoMeeting_t;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Service
public class JitsiMeetService {

	@org.springframework.beans.factory.annotation.Value("${jitsi.server.url:https://meet.jit.si}")
	private String jitsiServerUrl;

	private String buildRoomName(VideoMeeting_t meeting) {
		String base = meeting.getMeetingTitle() != null ? meeting.getMeetingTitle().toLowerCase()
				.replaceAll("[^a-z0-9]", "-").replaceAll("-{2,}", "-").replaceAll("^-|-$", "") : "meeting";

		if (base.length() > 40)
			base = base.substring(0, 40);

		String suffix = (meeting.getId() != null ? meeting.getId() : "") + "-" + System.currentTimeMillis() % 100000;

		return base + "-" + suffix;
	}

	public Map<String, String> createMeetLink(VideoMeeting_t meeting) {
		String roomName = buildRoomName(meeting);
		return buildResponse(roomName);
	}

	public Map<String, String> getMeetLinks(String roomName) {
		if (roomName == null || roomName.isBlank()) {
			throw new RuntimeException("Room name is required");
		}
		return buildResponse(roomName);
	}

	public Map<String, String> updateMeetLink(String existingRoomName, VideoMeeting_t meeting) {

		if (existingRoomName != null && !existingRoomName.isBlank()) {
			return buildResponse(existingRoomName);
		}

		return createMeetLink(meeting);
	}

	public void deleteMeetRoom(String roomName) {

	}

	public String buildEmbedUrl(String roomName, String displayName, boolean isHost) {
		String base = jitsiServerUrl + "/" + roomName;
		StringBuilder config = new StringBuilder(base + "#config.");

		config.append("startWithAudioMuted=false");
		config.append("&config.startWithVideoMuted=false");

		config.append("&config.prejoinPageEnabled=false");

		config.append(
				"&config.toolbarButtons=[\"microphone\",\"camera\",\"desktop\",\"chat\",\"tileview\",\"hangup\"]");

		if (displayName != null && !displayName.isBlank()) {
			config.append("&userInfo.displayName=").append(displayName.replace(" ", "%20"));
		}

		return base + "#" + config.toString().substring(base.length() + 1);
	}

	public String getServerUrl() {
		return jitsiServerUrl;
	}

	private Map<String, String> buildResponse(String roomName) {
		String participantUrl = jitsiServerUrl + "/" + roomName;

		Map<String, String> result = new HashMap<>();
		result.put("roomName", roomName);
		result.put("meetLink", participantUrl);
		result.put("hostLink", participantUrl);
		result.put("embedUrl", participantUrl);
		result.put("serverUrl", jitsiServerUrl);
		result.put("platform", "Jitsi Meet");
		return result;
	}
}