package com.codewithhimanshu.appointment.entity;

import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import javax.persistence.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "rn_booking_working_hours")
public class BookingWorkingHours_t {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_profile_id", nullable = false)
    private Long bookingProfileId;

    // 0=Sunday, 1=Monday, ... 6=Saturday
    @Column(name = "day_of_week")
    private Integer dayOfWeek;

    @Column(name = "is_working_day")
    private Boolean isWorkingDay = true;

    // e.g. "09:00"
    @Column(name = "start_time_local", length = 10)
    private String startTimeLocal;

    // e.g. "18:00"
    @Column(name = "end_time_local", length = 10)
    private String endTimeLocal;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
