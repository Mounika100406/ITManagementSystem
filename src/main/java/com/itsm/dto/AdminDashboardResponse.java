package com.itsm.dto;


public record AdminDashboardResponse(

    long totalUsers,

    long totalAdmins,

    long totalEmployees,

    long totalTechnicians

) {
}

