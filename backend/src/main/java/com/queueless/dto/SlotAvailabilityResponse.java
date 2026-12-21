package com.queueless.dto;

public record SlotAvailabilityResponse(
        String slot,
        int capacity,
        long booked,
        long remaining,
        boolean full
) {}
