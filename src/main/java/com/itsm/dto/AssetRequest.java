package com.itsm.dto;


import java.time.LocalDate;

import com.itsm.entity.AssetCategory;
import com.itsm.entity.AssetStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AssetRequest(

    @NotBlank(message = "Asset tag is required")
    String assetTag,

    @NotBlank(message = "Asset name is required")
    String assetName,

    @NotNull(message = "Category is required")
    AssetCategory category,

    String brand,

    String model,

    String serialNumber,

    LocalDate purchaseDate,

    LocalDate warrantyExpiryDate,

    @NotNull(message = "Asset status is required")
    AssetStatus status,

    Long employeeId

) {
}