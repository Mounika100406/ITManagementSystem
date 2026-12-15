package com.itsm.dto;

import com.itsm.entity.Role;

public record UserDashboardResponse(

    Long id,

    String name,

    String email,

    Role role

) {
}
