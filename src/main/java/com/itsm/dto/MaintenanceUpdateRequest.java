package com.itsm.dto;


import com.itsm.entity.MaintenanceStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MaintenanceUpdateRequest(

    @NotNull(message = "Maintenance status is required")
    MaintenanceStatus status,

    @Size(max = 2000, message = "Notes cannot exceed 2000 characters")
    String maintenanceNotes

) {
}