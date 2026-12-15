package com.itsm.dto;

import jakarta.validation.constraints.NotNull;

public record TicketAssignmentRequest(

    @NotNull(message = "Technician ID is required")
    Long technicianId

) {
}