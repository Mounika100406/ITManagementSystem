package com.itsm.controller;


import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.itsm.dto.AdminDashboardResponse;
import com.itsm.dto.UserDashboardResponse;
import com.itsm.service.DashboardService;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(
            DashboardService dashboardService) {

        this.dashboardService = dashboardService;
    }

    // Admin Dashboard
    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminDashboardResponse> getAdminDashboard() {

        return ResponseEntity.ok(
                dashboardService.getAdminDashboard()
        );
    }

    // Employee Dashboard
    @GetMapping("/employee")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<UserDashboardResponse> getEmployeeDashboard(
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                dashboardService.getEmployeeDashboard(
                        userDetails.getUsername()
                )
        );
    }

    // Technician Dashboard
    @GetMapping("/technician")
    @PreAuthorize("hasRole('TECHNICIAN')")
    public ResponseEntity<UserDashboardResponse> getTechnicianDashboard(
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(
                dashboardService.getTechnicianDashboard(
                        userDetails.getUsername()
                )
        );
    }
}
