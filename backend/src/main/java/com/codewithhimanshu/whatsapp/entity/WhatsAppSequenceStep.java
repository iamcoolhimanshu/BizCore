package com.codewithhimanshu.whatsapp.entity;

import lombok.*;
import javax.persistence.*;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "whatsapp_sequence_step")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WhatsAppSequenceStep extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "sequence_id", nullable = false, length = 100)
    private String sequence_id;

    @Column(name = "message_text", columnDefinition = "TEXT", nullable = false)
    private String message_text;

    @Column(name = "send_delay_days")
    private Integer send_delay_days;

    @Column(name = "step_order")
    private Integer step_order;

    @Column(name = "template_id", length = 100)
    private String template_id;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;
}
