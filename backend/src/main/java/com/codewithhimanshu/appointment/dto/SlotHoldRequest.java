package com.codewithhimanshu.appointment.dto;

import lombok.Data;

@Data
public class SlotHoldRequest {
    private Long bookingProfileId;
    private String slotDate;   // "2026-04-15"
    private String slotStart;  // "10:00"
    private String visitorSession; // random client-side UUID
}
