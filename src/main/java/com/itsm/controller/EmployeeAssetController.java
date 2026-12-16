package com.itsm.controller;


import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.itsm.dto.AssetResponse;
import com.itsm.service.AssetService;

@RestController
@RequestMapping("/api/employee/assets")
@PreAuthorize("hasRole('EMPLOYEE')")
public class EmployeeAssetController {

    private final AssetService assetService;

    public EmployeeAssetController(AssetService assetService) {
        this.assetService = assetService;
    }

    // VIEW ASSETS ASSIGNED TO LOGGED-IN EMPLOYEE
    @GetMapping
    public ResponseEntity<List<AssetResponse>> getMyAssets(
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                assetService.getEmployeeAssets(email)
        );
    }
}
