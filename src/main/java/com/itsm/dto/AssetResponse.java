package com.itsm.dto;

import java.time.LocalDate;

import com.itsm.entity.AssetCategory;
import com.itsm.entity.AssetStatus;

public record AssetResponse(

    Long id,
    String assetTag,
    String assetName,
    AssetCategory category,
    String brand,
    String model,
    String serialNumber,
    LocalDate purchaseDate,
    LocalDate warrantyExpiryDate,
    AssetStatus status,
    Long employeeId,
    String employeeCode,
    String employeeName

) {
}