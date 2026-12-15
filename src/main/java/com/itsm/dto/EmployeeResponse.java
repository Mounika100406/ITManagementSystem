package com.itsm.dto;


public record EmployeeResponse(

    Long id,
    String employeeCode,
    String department,
    String designation,
    String phone,
    Long userId,
    String userName,
    String userEmail

) {
}