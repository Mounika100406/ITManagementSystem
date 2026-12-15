package com.itsm.service;


import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.itsm.dto.MaintenanceRequest;
import com.itsm.dto.MaintenanceResponse;
import com.itsm.dto.MaintenanceUpdateRequest;
import com.itsm.entity.Asset;
import com.itsm.entity.AssetStatus;
import com.itsm.entity.Maintenance;
import com.itsm.entity.MaintenanceStatus;
import com.itsm.entity.MaintenanceType;
import com.itsm.entity.Role;
import com.itsm.entity.User;
import com.itsm.repository.AssetRepository;
import com.itsm.repository.MaintenanceRepository;
import com.itsm.repository.UserRepository;

@Service
@Transactional
public class MaintenanceService {

    private final MaintenanceRepository maintenanceRepository;
    private final AssetRepository assetRepository;
    private final UserRepository userRepository;

    public MaintenanceService(
            MaintenanceRepository maintenanceRepository,
            AssetRepository assetRepository,
            UserRepository userRepository) {

        this.maintenanceRepository = maintenanceRepository;
        this.assetRepository = assetRepository;
        this.userRepository = userRepository;
    }

    // ADMIN: CREATE MAINTENANCE RECORD
    public MaintenanceResponse createMaintenance(
            MaintenanceRequest request) {

        Asset asset = assetRepository.findById(request.assetId())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Asset not found"));

        if (asset.getStatus() == AssetStatus.RETIRED) {
            throw new IllegalArgumentException(
                    "Maintenance cannot be scheduled for a retired asset");
        }

        if (request.scheduledDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Scheduled date cannot be in the past");
        }

        if (maintenanceRepository.existsByAssetIdAndStatusIn(
                asset.getId(),
                List.of(
                        MaintenanceStatus.SCHEDULED,
                        MaintenanceStatus.IN_PROGRESS))) {

            throw new IllegalArgumentException(
                    "This asset already has active maintenance");
        }

        User technician = getTechnician(request.technicianId());

        Maintenance maintenance = new Maintenance(
                request.issueDescription(),
                request.maintenanceType(),
                MaintenanceStatus.SCHEDULED,
                request.scheduledDate(),
                asset,
                technician
        );

        asset.setStatus(AssetStatus.UNDER_MAINTENANCE);

        assetRepository.save(asset);

        Maintenance savedMaintenance =
                maintenanceRepository.save(maintenance);

        return convertToResponse(savedMaintenance);
    }

    // ADMIN: GET ALL MAINTENANCE RECORDS
    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getAllMaintenance() {

        return maintenanceRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // ADMIN: GET MAINTENANCE BY ID
    @Transactional(readOnly = true)
    public MaintenanceResponse getMaintenanceById(Long id) {

        Maintenance maintenance = maintenanceRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Maintenance record not found"));

        return convertToResponse(maintenance);
    }

    // ADMIN: ASSIGN OR REASSIGN TECHNICIAN
    public MaintenanceResponse assignTechnician(
            Long maintenanceId, Long technicianId) {

        Maintenance maintenance =
                maintenanceRepository.findById(maintenanceId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Maintenance record not found"));

        if (maintenance.getStatus() == MaintenanceStatus.COMPLETED
                || maintenance.getStatus() == MaintenanceStatus.CANCELLED) {

            throw new IllegalArgumentException(
                    "Cannot assign a technician to a completed or cancelled record");
        }

        User technician = getTechnician(technicianId);

        maintenance.setTechnician(technician);

        Maintenance updated =
                maintenanceRepository.save(maintenance);

        return convertToResponse(updated);
    }

    // TECHNICIAN: GET ASSIGNED MAINTENANCE
    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getAssignedMaintenance(String email) {

        return maintenanceRepository
                .findByTechnicianEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    // TECHNICIAN: GET ASSIGNED MAINTENANCE BY ID
    @Transactional(readOnly = true)
    public MaintenanceResponse getAssignedMaintenanceById(
            Long id, String email) {

        Maintenance maintenance = maintenanceRepository
                .findByIdAndTechnicianEmail(id, email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Assigned maintenance record not found"));

        return convertToResponse(maintenance);
    }

    // TECHNICIAN: UPDATE MAINTENANCE STATUS AND NOTES
    public MaintenanceResponse updateMaintenance(
            Long id,
            MaintenanceUpdateRequest request,
            String email) {

        Maintenance maintenance = maintenanceRepository
                .findByIdAndTechnicianEmail(id, email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Assigned maintenance record not found"));

        if (maintenance.getStatus() == MaintenanceStatus.COMPLETED
                || maintenance.getStatus() == MaintenanceStatus.CANCELLED) {

            throw new IllegalArgumentException(
                    "Completed or cancelled maintenance cannot be updated");
        }

        if (request.status() != MaintenanceStatus.IN_PROGRESS
                && request.status() != MaintenanceStatus.COMPLETED) {

            throw new IllegalArgumentException(
                    "Technician can only set IN_PROGRESS or COMPLETED");
        }

        maintenance.setStatus(request.status());
        maintenance.setMaintenanceNotes(request.maintenanceNotes());

        Asset asset = maintenance.getAsset();

        if (request.status() == MaintenanceStatus.COMPLETED) {

            maintenance.setCompletedDate(LocalDate.now());

            if (asset.getEmployee() != null) {
                asset.setStatus(AssetStatus.ASSIGNED);
            } else {
                asset.setStatus(AssetStatus.AVAILABLE);
            }

            assetRepository.save(asset);
        }

        Maintenance updated =
                maintenanceRepository.save(maintenance);

        return convertToResponse(updated);
    }

    // ADMIN: CANCEL MAINTENANCE
    public MaintenanceResponse cancelMaintenance(Long id) {

        Maintenance maintenance = maintenanceRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Maintenance record not found"));

        if (maintenance.getStatus() == MaintenanceStatus.COMPLETED
                || maintenance.getStatus() == MaintenanceStatus.CANCELLED) {

            throw new IllegalArgumentException(
                    "This maintenance record cannot be cancelled");
        }

        maintenance.setStatus(MaintenanceStatus.CANCELLED);

        Asset asset = maintenance.getAsset();

        if (asset.getEmployee() != null) {
            asset.setStatus(AssetStatus.ASSIGNED);
        } else {
            asset.setStatus(AssetStatus.AVAILABLE);
        }

        assetRepository.save(asset);

        Maintenance updated =
                maintenanceRepository.save(maintenance);

        return convertToResponse(updated);
    }

    // FIND TECHNICIAN
    private User getTechnician(Long technicianId) {

        if (technicianId == null) {
            return null;
        }

        User technician = userRepository.findById(technicianId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Technician not found"));

        if (technician.getRole() != Role.TECHNICIAN) {
            throw new IllegalArgumentException(
                    "Selected user is not a technician");
        }

        return technician;
    }

    // CONVERT ENTITY TO RESPONSE DTO
    private MaintenanceResponse convertToResponse(
            Maintenance maintenance) {

        Asset asset = maintenance.getAsset();
        User technician = maintenance.getTechnician();

        return new MaintenanceResponse(
                maintenance.getId(),
                maintenance.getIssueDescription(),
                maintenance.getMaintenanceType(),
                maintenance.getStatus(),
                maintenance.getScheduledDate(),
                maintenance.getCompletedDate(),
                maintenance.getMaintenanceNotes(),
                maintenance.getCreatedAt(),
                maintenance.getUpdatedAt(),
                asset.getId(),
                asset.getAssetTag(),
                asset.getAssetName(),
                technician != null ? technician.getId() : null,
                technician != null ? technician.getName() : null,
                technician != null ? technician.getEmail() : null
        );
    }
}