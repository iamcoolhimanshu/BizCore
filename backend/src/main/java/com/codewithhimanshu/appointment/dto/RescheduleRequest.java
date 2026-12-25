package com.codewithhimanshu.appointment.dto;

import lombok.Data;

@Data
public class RescheduleRequest {
    private String newDate;    // "2026-04-20"
    private String newStart;   // "14:00"
    private String reason;
}
