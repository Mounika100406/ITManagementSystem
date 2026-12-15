package com.itsm.dto;


import java.time.LocalDateTime;

import com.itsm.entity.TicketCategory;
import com.itsm.entity.TicketPriority;
import com.itsm.entity.TicketStatus;

public record TicketResponse(

    Long id,
    String title,
    String description,
    TicketCategory category,
    TicketPriority priority,
    TicketStatus status,
    LocalDateTime createdAt,
    LocalDateTime updatedAt,
    Long employeeId,
    String employeeCode,
    String employeeName,
    Long technicianId,
    String technicianName,
    String technicianEmail

) {
}