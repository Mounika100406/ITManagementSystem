
package com.itsm.service;

import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.itsm.dto.AssetRequest;
import com.itsm.dto.AssetResponse;
import com.itsm.entity.Asset;
import com.itsm.entity.AssetStatus;
import com.itsm.entity.Employee;
import com.itsm.repository.AssetRepository;
import com.itsm.repository.EmployeeRepository;

@Service
@Transactional
public class AssetService {

    private final AssetRepository assetRepository;
    private final EmployeeRepository employeeRepository;

    public AssetService(
            AssetRepository assetRepository,
            EmployeeRepository employeeRepository) {

        this.assetRepository = assetRepository;
        this.employeeRepository = employeeRepository;
    }


    // ========================================
    // CREATE ASSET
    // ========================================

    public AssetResponse createAsset(AssetRequest request) {

        if (assetRepository.existsByAssetTag(request.assetTag())) {
            throw new IllegalArgumentException(
                    "Asset tag already exists");
        }

        if (request.serialNumber() != null
                && !request.serialNumber().isBlank()
                && assetRepository.existsBySerialNumber(
                        request.serialNumber())) {

            throw new IllegalArgumentException(
                    "Serial number already exists");
        }

        Employee employee = getEmployee(request.employeeId());

        validateAssignment(request.status(), employee);

        Asset asset = new Asset(
                request.assetTag(),
                request.assetName(),
                request.category(),
                request.brand(),
                request.model(),
                request.serialNumber(),
                request.purchaseDate(),
                request.warrantyExpiryDate(),
                request.status(),
                employee
        );

        Asset savedAsset = assetRepository.save(asset);

        return convertToResponse(savedAsset);
    }


    // ========================================
    // GET ALL ASSETS (ADMIN)
    // ========================================

    @Transactional(readOnly = true)
    public List<AssetResponse> getAllAssets() {

        return assetRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }


    // ========================================
    // GET ASSETS ASSIGNED TO EMPLOYEE
    // ========================================

    @Transactional(readOnly = true)
    public List<AssetResponse> getEmployeeAssets(String email) {

        return assetRepository.findAllByOrderByIdAsc()
                .stream()
                .filter(asset ->
                        asset.getEmployee() != null
                        && asset.getEmployee().getUser() != null
                        && Objects.equals(
                                asset.getEmployee().getUser().getEmail(),
                                email
                        )
                )
                .map(this::convertToResponse)
                .toList();
    }


    // ========================================
    // GET ASSET BY ID
    // ========================================

    @Transactional(readOnly = true)
    public AssetResponse getAssetById(Long id) {

        Asset asset = assetRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Asset not found"));

        return convertToResponse(asset);
    }


    // ========================================
    // UPDATE ASSET
    // ========================================

    public AssetResponse updateAsset(
            Long id, AssetRequest request) {

        Asset asset = assetRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Asset not found"));

        if (assetRepository.existsByAssetTagAndIdNot(
                request.assetTag(), id)) {

            throw new IllegalArgumentException(
                    "Asset tag already exists");
        }

        if (request.serialNumber() != null
                && !request.serialNumber().isBlank()
                && assetRepository.existsBySerialNumberAndIdNot(
                        request.serialNumber(), id)) {

            throw new IllegalArgumentException(
                    "Serial number already exists");
        }

        Employee employee = getEmployee(request.employeeId());

        validateAssignment(request.status(), employee);

        asset.setAssetTag(request.assetTag());
        asset.setAssetName(request.assetName());
        asset.setCategory(request.category());
        asset.setBrand(request.brand());
        asset.setModel(request.model());
        asset.setSerialNumber(request.serialNumber());
        asset.setPurchaseDate(request.purchaseDate());
        asset.setWarrantyExpiryDate(request.warrantyExpiryDate());
        asset.setStatus(request.status());
        asset.setEmployee(employee);

        Asset updatedAsset = assetRepository.save(asset);

        return convertToResponse(updatedAsset);
    }


    // ========================================
    // DELETE ASSET
    // ========================================

    public void deleteAsset(Long id) {

        Asset asset = assetRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Asset not found"));

        assetRepository.delete(asset);
    }


    // ========================================
    // FIND EMPLOYEE
    // ========================================

    private Employee getEmployee(Long employeeId) {

        if (employeeId == null) {
            return null;
        }

        return employeeRepository.findById(employeeId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Employee not found"));
    }


    // ========================================
    // VALIDATE ASSIGNMENT
    // ========================================

    private void validateAssignment(
            AssetStatus status, Employee employee) {

        if (status == AssetStatus.ASSIGNED && employee == null) {

            throw new IllegalArgumentException(
                    "An employee must be selected for an assigned asset");
        }

        if (status == AssetStatus.AVAILABLE && employee != null) {

            throw new IllegalArgumentException(
                    "An available asset cannot be assigned to an employee");
        }

        if (status == AssetStatus.RETIRED && employee != null) {

            throw new IllegalArgumentException(
                    "A retired asset cannot be assigned to an employee");
        }
    }


    // ========================================
    // CONVERT ENTITY TO DTO
    // ========================================

    private AssetResponse convertToResponse(Asset asset) {

        Employee employee = asset.getEmployee();

        return new AssetResponse(
                asset.getId(),
                asset.getAssetTag(),
                asset.getAssetName(),
                asset.getCategory(),
                asset.getBrand(),
                asset.getModel(),
                asset.getSerialNumber(),
                asset.getPurchaseDate(),
                asset.getWarrantyExpiryDate(),
                asset.getStatus(),
                employee != null ? employee.getId() : null,
                employee != null ? employee.getEmployeeCode() : null,
                employee != null ? employee.getUser().getName() : null
        );
    }

}
