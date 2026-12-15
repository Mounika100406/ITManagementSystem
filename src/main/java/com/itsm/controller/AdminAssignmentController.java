package com.itsm.controller;


import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.itsm.dto.TechnicianResponse;
import com.itsm.dto.TicketAssignmentRequest;
import com.itsm.dto.TicketResponse;
import com.itsm.service.TicketService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/assignments")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAssignmentController {

    private final TicketService ticketService;

    public AdminAssignmentController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    // GET ALL TECHNICIANS
    @GetMapping("/technicians")
    public ResponseEntity<List<TechnicianResponse>> getAllTechnicians() {

        return ResponseEntity.ok(
                ticketService.getAllTechnicians());
    }

    // ASSIGN TICKET TO TECHNICIAN
    @PatchMapping("/tickets/{ticketId}")
    public ResponseEntity<TicketResponse> assignTechnician(
            @PathVariable Long ticketId,
            @Valid @RequestBody TicketAssignmentRequest request) {

        return ResponseEntity.ok(
                ticketService.assignTechnician(
                        ticketId, request.technicianId()));
    }
}