package com.queueless.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "service_centres")
public class ServiceCentre {

    public enum ApprovalStatus {
        PENDING, APPROVED, REJECTED
    }

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, length = 60)
    private String category;

    @Column(nullable = false, length = 255)
    private String address;

    @Column(name = "open_hours", nullable = false, length = 80)
    private String openHours;

    @Column(precision = 2, scale = 1)
    private BigDecimal rating = new BigDecimal("4.5");

    @Column(name = "token_prefix", nullable = false, length = 5)
    private String tokenPrefix = "Q";

    @Column(name = "provider_id", nullable = false, length = 64)
    private String providerId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApprovalStatus status = ApprovalStatus.PENDING;

    @Column(name = "queue_paused", nullable = false)
    private boolean queuePaused = false;

    @Column(name = "avg_service_mins", nullable = false)
    private int avgServiceMins = 10;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getOpenHours() { return openHours; }
    public void setOpenHours(String openHours) { this.openHours = openHours; }
    public BigDecimal getRating() { return rating; }
    public void setRating(BigDecimal rating) { this.rating = rating; }
    public String getTokenPrefix() { return tokenPrefix; }
    public void setTokenPrefix(String tokenPrefix) { this.tokenPrefix = tokenPrefix; }
    public String getProviderId() { return providerId; }
    public void setProviderId(String providerId) { this.providerId = providerId; }
    public ApprovalStatus getStatus() { return status; }
    public void setStatus(ApprovalStatus status) { this.status = status; }
    public boolean isQueuePaused() { return queuePaused; }
    public void setQueuePaused(boolean queuePaused) { this.queuePaused = queuePaused; }
    public int getAvgServiceMins() { return avgServiceMins; }
    public void setAvgServiceMins(int avgServiceMins) { this.avgServiceMins = avgServiceMins; }
}
