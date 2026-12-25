package com.codewithhimanshu.whatsapp.entity;

import lombok.*;
import javax.persistence.*;
import com.codewithhimanshu.demo.Entity.Extension;

@Entity
@Table(name = "whatsapp_task")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class WhatsAppTask extends Extension {
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "task_title", nullable = false, length = 255)
    private String task_title;

    @Column(name = "group_id", length = 100)
    private String group_id;

    @Column(name = "assigned_to", nullable = false, length = 100)
    private String assigned_to;

    @Column(name = "due_date", length = 30)
    private String due_date;

    @Column(name = "priority", length = 50)
    private String priority;

    @Column(name = "status", length = 50)
    private String status;

    @Column(name = "source_message", columnDefinition = "TEXT")
    private String source_message;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;
}
