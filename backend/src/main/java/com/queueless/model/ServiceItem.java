package com.queueless.model;

import jakarta.persistence.*;

@Entity
@Table(name = "services")
public class ServiceItem {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "centre_id", nullable = false, length = 64)
    private String centreId;

    @Column(nullable = false, length = 140)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "duration_mins", nullable = false)
    private int durationMins = 10;

    @Column(name = "fee_label", nullable = false, length = 40)
    private String feeLabel = "Free";

    @Column(name = "counter_label", nullable = false, length = 60)
    private String counterLabel = "Counter 1";

    @Column(name = "capacity_per_slot", nullable = false)
    private int capacityPerSlot = 4;

    @Column(nullable = false)
    private boolean active = true;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCentreId() { return centreId; }
    public void setCentreId(String centreId) { this.centreId = centreId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public int getDurationMins() { return durationMins; }
    public void setDurationMins(int durationMins) { this.durationMins = durationMins; }
    public String getFeeLabel() { return feeLabel; }
    public void setFeeLabel(String feeLabel) { this.feeLabel = feeLabel; }
    public String getCounterLabel() { return counterLabel; }
    public void setCounterLabel(String counterLabel) { this.counterLabel = counterLabel; }
    public int getCapacityPerSlot() { return capacityPerSlot; }
    public void setCapacityPerSlot(int capacityPerSlot) { this.capacityPerSlot = capacityPerSlot; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
