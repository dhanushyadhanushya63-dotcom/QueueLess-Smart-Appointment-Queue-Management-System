package com.queueless.dto;

import com.queueless.model.User;

public record AuthResponse(
        String token,
        String userId,
        String name,
        String email,
        User.Role role,
        User.Status status
) {}
