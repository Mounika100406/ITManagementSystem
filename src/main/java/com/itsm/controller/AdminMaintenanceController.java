package com.itsm.controller;



import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.itsm.dto.MaintenanceRequest;
import com.itsm.dto.MaintenanceResponse;
import com.itsm.service.MaintenanceService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/maintenance")
@PreAuthorize("hasRole('ADMIN')")
public class AdminMaintenanceController {

    private final MaintenanceService maintenanceService;

    public AdminMaintenanceController(
            MaintenanceService maintenanceService) {

        this.maintenanceService = maintenanceService;
    }

    // CREATE MAINTENANCE
    @PostMapping
    public ResponseEntity<MaintenanceResponse> createMaintenance(
            @Valid @RequestBody MaintenanceRequest request) {

        MaintenanceResponse response =
                maintenanceService.createMaintenance(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }

    // GET ALL MAINTENANCE
    @GetMapping
    public ResponseEntity<List<MaintenanceResponse>> getAllMaintenance() {

        return ResponseEntity.ok(
                maintenanceService.getAllMaintenance());
    }

    // GET MAINTENANCE BY ID
    @GetMapping("/{id}")
    public ResponseEntity<MaintenanceResponse> getMaintenanceById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                maintenanceService.getMaintenanceById(id));
    }

    // ASSIGN OR REASSIGN TECHNICIAN
    @PatchMapping("/{id}/assign/{technicianId}")
    public ResponseEntity<MaintenanceResponse> assignTechnician(
            @PathVariable Long id,
            @PathVariable Long technicianId) {

        return ResponseEntity.ok(
                maintenanceService.assignTechnician(
                        id, technicianId));
    }

    // CANCEL MAINTENANCE
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<MaintenanceResponse> cancelMaintenance(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                maintenanceService.cancelMaintenance(id));
    }
}