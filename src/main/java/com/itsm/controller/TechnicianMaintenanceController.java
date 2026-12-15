package com.itsm.controller;



import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.itsm.dto.MaintenanceResponse;
import com.itsm.dto.MaintenanceUpdateRequest;
import com.itsm.service.MaintenanceService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/technician/maintenance")
@PreAuthorize("hasRole('TECHNICIAN')")
public class TechnicianMaintenanceController {

    private final MaintenanceService maintenanceService;

    public TechnicianMaintenanceController(
            MaintenanceService maintenanceService) {

        this.maintenanceService = maintenanceService;
    }

    // GET ASSIGNED MAINTENANCE
    @GetMapping
    public ResponseEntity<List<MaintenanceResponse>> getAssignedMaintenance(
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                maintenanceService.getAssignedMaintenance(
                        userDetails.getUsername()));
    }

    // GET ASSIGNED MAINTENANCE BY ID
    @GetMapping("/{id}")
    public ResponseEntity<MaintenanceResponse> getAssignedMaintenanceById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                maintenanceService.getAssignedMaintenanceById(
                        id, userDetails.getUsername()));
    }

    // UPDATE MAINTENANCE STATUS AND NOTES
    @PatchMapping("/{id}")
    public ResponseEntity<MaintenanceResponse> updateMaintenance(
            @PathVariable Long id,
            @Valid @RequestBody MaintenanceUpdateRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                maintenanceService.updateMaintenance(
                        id, request, userDetails.getUsername()));
    }
}