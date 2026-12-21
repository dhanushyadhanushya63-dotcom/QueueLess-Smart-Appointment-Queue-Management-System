package com.queueless.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record BookAppointmentRequest(
        @NotBlank String centreId,
        @NotBlank String serviceId,
        @NotNull LocalDate date,
        @NotBlank String slot,
        String notes
) {}
