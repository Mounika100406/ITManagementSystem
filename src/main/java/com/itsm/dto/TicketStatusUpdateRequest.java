package com.itsm.dto;


import com.itsm.entity.TicketStatus;

import jakarta.validation.constraints.NotNull;

public record TicketStatusUpdateRequest(

    @NotNull(message = "Ticket status is required")
    TicketStatus status

) {
}