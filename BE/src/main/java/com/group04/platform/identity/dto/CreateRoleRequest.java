package com.group04.platform.identity.dto;

import static com.group04.platform.platform.validation.Text.strip;

import com.group04.platform.platform.validation.Required;

public record CreateRoleRequest(@Required String code, @Required String name, String description) {
    public CreateRoleRequest {
        code = strip(code); name = strip(name);
    }
}
