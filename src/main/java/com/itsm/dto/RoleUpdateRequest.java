package com.itsm.dto;


import com.itsm.entity.Role;

import jakarta.validation.constraints.NotNull;

public record RoleUpdateRequest(

    @NotNull(message = "Role is required")
    Role role

) {
}
