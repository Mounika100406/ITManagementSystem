package com.itsm.service;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.itsm.dto.AdminDashboardResponse;
import com.itsm.dto.UserDashboardResponse;
import com.itsm.entity.Role;
import com.itsm.entity.User;
import com.itsm.repository.UserRepository;

@Service
public class DashboardService {

    private final UserRepository userRepository;

    public DashboardService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Admin dashboard
    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard() {

        long totalUsers = userRepository.count();

        long totalAdmins =
                userRepository.countByRole(Role.ADMIN);

        long totalEmployees =
                userRepository.countByRole(Role.EMPLOYEE);

        long totalTechnicians =
                userRepository.countByRole(Role.TECHNICIAN);

        return new AdminDashboardResponse(
                totalUsers,
                totalAdmins,
                totalEmployees,
                totalTechnicians
        );
    }

    // Employee dashboard
    @Transactional(readOnly = true)
    public UserDashboardResponse getEmployeeDashboard(
            String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new IllegalArgumentException("User not found"));

        return new UserDashboardResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }

    // Technician dashboard
    @Transactional(readOnly = true)
    public UserDashboardResponse getTechnicianDashboard(
            String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new IllegalArgumentException("User not found"));

        return new UserDashboardResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }
}
