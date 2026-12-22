package com.queueless.controller;

import com.queueless.model.Appointment;
import com.queueless.repository.AppointmentRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentRepository appointments;

    public AppointmentController(AppointmentRepository appointments) {
        this.appointments = appointments;
    }

    @GetMapping("/customer/{customerId}")
    public List<Appointment> history(@PathVariable String customerId) {
        return appointments.findByCustomerIdOrderByCreatedAtDesc(customerId);
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<?> cancel(@PathVariable String id) {
        return appointments.findById(id).map(apt -> {
            apt.setStatus(Appointment.Status.CANCELLED);
            appointments.save(apt);
            return ResponseEntity.ok(Map.of("token", apt.getTokenCode(), "status", "CANCELLED"));
        }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}
