package com.codewithhimanshu.whatsapp.entity;

import lombok.*;
import javax.persistence.*;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "whatsapp_message")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WhatsAppMessage extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "group_id", length = 100)
    private String group_id;

    @Column(name = "sender_name", nullable = false, length = 255)
    private String sender_name;

    @Column(name = "message_text", columnDefinition = "TEXT")
    private String message_text;

    @Column(name = "message_category", length = 100)
    private String message_category;

    @Column(name = "priority", length = 50)
    private String priority;

    @Column(name = "message_date", length = 30)
    private String message_date;

    @Column(name = "response_status", length = 50)
    private String response_status;

    @Column(name = "assigned_to", length = 100)
    private String assigned_to;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;
}
