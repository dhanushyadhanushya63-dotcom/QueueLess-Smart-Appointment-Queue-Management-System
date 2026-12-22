package com.queueless.controller;

import com.queueless.model.ServiceCentre;
import com.queueless.model.User;
import com.queueless.repository.ServiceCentreRepository;
import com.queueless.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;


@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ServiceCentreRepository centres;
    private final UserRepository users;

    public AdminController(ServiceCentreRepository centres, UserRepository users) {
        this.centres = centres;
        this.users = users;
    }

    @PatchMapping("/centres/{id}/status")
    public ResponseEntity<?> setCentreStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        ServiceCentre.ApprovalStatus status = ServiceCentre.ApprovalStatus.valueOf(body.get("status"));
        return centres.findById(id).map(c -> {
            c.setStatus(status);
            centres.save(c);
            return ResponseEntity.ok(Map.of("centreId", id, "status", status.name()));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<?> setUserStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        User.Status status = User.Status.valueOf(body.get("status"));
        return users.findById(id).map(u -> {
            u.setStatus(status);
            users.save(u);
            return ResponseEntity.ok(Map.of("userId", id, "status", status.name()));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
