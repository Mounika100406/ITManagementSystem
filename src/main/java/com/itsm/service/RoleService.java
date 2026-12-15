package com.itsm.service;


import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.itsm.dto.RoleUpdateRequest;
import com.itsm.dto.UserResponse;
import com.itsm.entity.User;
import com.itsm.repository.UserRepository;

@Service
public class RoleService {

    private final UserRepository userRepository;

    public RoleService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // View all registered users
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(user -> new UserResponse(
                        user.getId(),
                        user.getName(),
                        user.getEmail(),
                        user.getRole()
                ))
                .toList();
    }

    // Change the role of an existing user
    @Transactional
    public UserResponse updateUserRole(
            Long userId,
            RoleUpdateRequest request,
            String adminEmail) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                    new IllegalArgumentException("User not found"));

        // Prevent admin from changing their own role
        if (user.getEmail().equals(adminEmail)) {
            throw new IllegalArgumentException(
                    "You cannot change your own role");
        }

        user.setRole(request.role());

        User updatedUser = userRepository.save(user);

        return new UserResponse(
                updatedUser.getId(),
                updatedUser.getName(),
                updatedUser.getEmail(),
                updatedUser.getRole()
        );
    }
}
