package com.itsm.controller;



import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.itsm.dto.AssetRequest;
import com.itsm.dto.AssetResponse;
import com.itsm.service.AssetService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/assets")
@PreAuthorize("hasRole('ADMIN')")
public class AssetController {

    private final AssetService assetService;

    public AssetController(AssetService assetService) {
        this.assetService = assetService;
    }

    // CREATE ASSET
    @PostMapping
    public ResponseEntity<AssetResponse> createAsset(
            @Valid @RequestBody AssetRequest request) {

        AssetResponse response = assetService.createAsset(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }

    // GET ALL ASSETS
    @GetMapping
    public ResponseEntity<List<AssetResponse>> getAllAssets() {

        return ResponseEntity.ok(
                assetService.getAllAssets());
    }

    // GET ASSET BY ID
    @GetMapping("/{id}")
    public ResponseEntity<AssetResponse> getAssetById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                assetService.getAssetById(id));
    }

    // UPDATE ASSET
    @PutMapping("/{id}")
    public ResponseEntity<AssetResponse> updateAsset(
            @PathVariable Long id,
            @Valid @RequestBody AssetRequest request) {

        return ResponseEntity.ok(
                assetService.updateAsset(id, request));
    }

    // DELETE ASSET
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteAsset(
            @PathVariable Long id) {

        assetService.deleteAsset(id);

        return ResponseEntity.ok(
                "Asset deleted successfully");
    }
}