package com.codewithhimanshu.appointment.dto;

import lombok.Data;

@Data
public class PublicBookingRequest {
    private String holdToken;        // acquired from /hold endpoint
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String visitorMessage;
    private String timezone;         // visitor's timezone
}
