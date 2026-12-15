package com.itsm.dto;


import java.time.LocalDate;
import java.time.LocalDateTime;

import com.itsm.entity.MaintenanceStatus;
import com.itsm.entity.MaintenanceType;

public record MaintenanceResponse(

    Long id,
    String issueDescription,
    MaintenanceType maintenanceType,
    MaintenanceStatus status,
    LocalDate scheduledDate,
    LocalDate completedDate,
    String maintenanceNotes,
    LocalDateTime createdAt,
    LocalDateTime updatedAt,
    Long assetId,
    String assetTag,
    String assetName,
    Long technicianId,
    String technicianName,
    String technicianEmail

) {
}