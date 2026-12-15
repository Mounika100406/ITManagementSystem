package com.itsm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record EmployeeUpdateRequest(

    @NotBlank(message = "Employee code is required")
    String employeeCode,

    @NotBlank(message = "Department is required")
    String department,

    @NotBlank(message = "Designation is required")
    String designation,

    @Pattern(
        regexp = "^[0-9]{10}$",
        message = "Phone number must contain 10 digits"
    )
    String phone

) {
}