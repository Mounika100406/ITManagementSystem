package com.itsm.controller;


import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.itsm.dto.TicketResponse;
import com.itsm.entity.TicketStatus;
import com.itsm.service.TicketService;

import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/api/technician/tickets")
@PreAuthorize("hasRole('TECHNICIAN')")
public class TechnicianTicketController {

    private final TicketService ticketService;

    public TechnicianTicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    // VIEW ASSIGNED TICKETS
    @GetMapping
    public ResponseEntity<List<TicketResponse>> getAssignedTickets(
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                ticketService.getAssignedTickets(
                        userDetails.getUsername()));
    }

    // VIEW ASSIGNED TICKET BY ID
    @GetMapping("/{ticketId}")
    public ResponseEntity<TicketResponse> getAssignedTicketById(
            @PathVariable Long ticketId,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                ticketService.getAssignedTicketById(
                        ticketId, userDetails.getUsername()));
    }

    // UPDATE ASSIGNED TICKET STATUS
    @PatchMapping("/{ticketId}/status")
    public ResponseEntity<TicketResponse> updateTicketStatus(
            @PathVariable Long ticketId,
            @RequestParam @NotNull TicketStatus status,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                ticketService.updateAssignedTicketStatus(
                        ticketId,
                        status,
                        userDetails.getUsername()));
    }
}