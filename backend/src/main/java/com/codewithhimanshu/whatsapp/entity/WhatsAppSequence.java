package com.codewithhimanshu.whatsapp.entity;

import lombok.*;
import javax.persistence.*;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "whatsapp_sequence")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WhatsAppSequence extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "sequence_name", nullable = false, length = 255)
    private String sequence_name;

    @Column(name = "wa_number", length = 30)
    private String wa_number;

    @Column(name = "trigger_type", length = 100)
    private String trigger_type;

    @Column(name = "status", length = 50)
    private String status;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
}
