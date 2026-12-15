package com.itsm.controller;


import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.itsm.dto.RoleUpdateRequest;
import com.itsm.dto.UserResponse;
import com.itsm.service.RoleService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    // Admin can view all users
    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getAllUsers() {

        return ResponseEntity.ok(
                roleService.getAllUsers()
        );
    }

    // Admin can update another user's role
    @PatchMapping("/users/{userId}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> updateUserRole(

            @PathVariable Long userId,

            @Valid @RequestBody RoleUpdateRequest request,

            @AuthenticationPrincipal UserDetails currentUser) {

        UserResponse response = roleService.updateUserRole(
                userId,
                request,
                currentUser.getUsername()
        );

        return ResponseEntity.ok(response);
    }
}
