package com.itsm.controller;


import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.itsm.dto.TicketRequest;
import com.itsm.dto.TicketResponse;
import com.itsm.service.TicketService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/tickets")
@PreAuthorize("hasRole('EMPLOYEE')")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    // CREATE TICKET
    @PostMapping
    public ResponseEntity<TicketResponse> createTicket(
            @Valid @RequestBody TicketRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        TicketResponse response = ticketService.createTicket(
                request, userDetails.getUsername());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }

    // GET MY TICKETS
    @GetMapping
    public ResponseEntity<List<TicketResponse>> getMyTickets(
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                ticketService.getMyTickets(
                        userDetails.getUsername()));
    }

    // GET MY TICKET BY ID
    @GetMapping("/{id}")
    public ResponseEntity<TicketResponse> getMyTicketById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                ticketService.getMyTicketById(
                        id, userDetails.getUsername()));
    }

    // CANCEL MY TICKET
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<TicketResponse> cancelMyTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                ticketService.cancelMyTicket(
                        id, userDetails.getUsername()));
    }
}