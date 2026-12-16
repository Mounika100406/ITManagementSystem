
package com.itsm.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class PageController {

    // Home page
    @GetMapping("/")
    public String home() {
        return "login";
    }

    // Login page
    @GetMapping("/login")
    public String login() {
        return "login";
    }

    // Registration page
    @GetMapping("/register")
    public String register() {
        return "register";
    }

    // Admin dashboard
    @GetMapping("/admin/dashboard")
    public String adminDashboard() {
        return "admin/dashboard";
    }

    // Employee dashboard
    @GetMapping("/employee/dashboard")
    public String employeeDashboard() {
        return "employee/dashboard";
    }

    // Technician dashboard
    @GetMapping("/technician/dashboard")
    public String technicianDashboard() {
        return "technician/dashboard";
    }

    // Admin Employee Management page
    @GetMapping("/admin/employees")
    public String employees() {
        return "admin/employees";
    }
    @GetMapping("/admin/assets")
    public String assets() {
        return "admin/assets";
    }
    @GetMapping("/employee/tickets")
    public String employeeTickets() {
        return "employee/tickets";
    }
    @GetMapping("/admin/tickets")
    public String adminTickets() {
        return "admin/tickets";
    }
    @GetMapping("/admin/assignments")
    public String assignments() {
        return "admin/assignments";
    }
    @GetMapping("/admin/maintenance")
    public String adminMaintenance() {
        return "admin/maintenance";
    }
    @GetMapping("/technician/maintenance")
    public String technicianMaintenance() {
        return "technician/maintenance";
    }
    @GetMapping("/admin/reports")
    public String reports() {
        return "admin/reports";
    }
    @GetMapping("/admin/users")
    public String manageUsers() {
        return "admin/users";
    }
 // Employee Assets page
    @GetMapping("/employee/assets")
    public String employeeAssets() {
        return "employee/assets";
    }

}
