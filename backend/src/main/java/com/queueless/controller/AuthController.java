package com.queueless.controller;

import com.queueless.model.User;
import com.queueless.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository users;

    public AuthController(UserRepository users) {
        this.users = users;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        if (email.isBlank() || users.existsByEmailIgnoreCase(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Email is invalid or already registered."));
        }
        User user = new User();
        user.setId("u-" + UUID.randomUUID());
        user.setFullName(body.getOrDefault("name", "Customer"));
        user.setEmail(email);
        user.setPhone(body.getOrDefault("phone", ""));
        user.setPasswordHash("REPLACE_WITH_BCRYPT");
        user.setRole(User.Role.valueOf(body.getOrDefault("role", "CUSTOMER").toUpperCase()));
        users.save(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "userId", user.getId(),
                "email", user.getEmail(),
                "role", user.getRole()
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim();
        return users.findByEmailIgnoreCase(email)
                .<ResponseEntity<?>>map(u -> ResponseEntity.ok(Map.of(
                        "userId", u.getId(),
                        "name", u.getFullName(),
                        "role", u.getRole(),
                        "status", u.getStatus()
                )))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Invalid credentials")));
    }
}
