package com.itsm.dto;

import java.time.LocalDate;

import com.itsm.entity.MaintenanceType;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MaintenanceRequest(

    @NotNull(message = "Asset ID is required")
    Long assetId,

    @NotBlank(message = "Issue description is required")
    @Size(max = 2000)
    String issueDescription,

    @NotNull(message = "Maintenance type is required")
    MaintenanceType maintenanceType,

    @NotNull(message = "Scheduled date is required")
    LocalDate scheduledDate,

    Long technicianId

) {
}