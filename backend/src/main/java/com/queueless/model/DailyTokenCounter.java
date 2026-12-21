package com.queueless.model;

import jakarta.persistence.*;
import java.io.Serializable;
import java.time.LocalDate;
import java.util.Objects;

@Entity
@Table(name = "daily_token_counters")
@IdClass(DailyTokenCounter.CounterKey.class)
public class DailyTokenCounter {

    public static class CounterKey implements Serializable {
        private String centreId;
        private LocalDate queueDate;
        public CounterKey() {}
        public CounterKey(String centreId, LocalDate queueDate) {
            this.centreId = centreId;
            this.queueDate = queueDate;
        }
        @Override public boolean equals(Object o) {
            if (this == o) return true;
            if (!(o instanceof CounterKey that)) return false;
            return Objects.equals(centreId, that.centreId) && Objects.equals(queueDate, that.queueDate);
        }
        @Override public int hashCode() { return Objects.hash(centreId, queueDate); }
    }

    @Id @Column(name = "centre_id", length = 64)
    private String centreId;

    @Id @Column(name = "queue_date")
    private LocalDate queueDate;

    @Column(name = "last_seq", nullable = false)
    private int lastSeq = 0;

    public String getCentreId() { return centreId; }
    public void setCentreId(String centreId) { this.centreId = centreId; }
    public LocalDate getQueueDate() { return queueDate; }
    public void setQueueDate(LocalDate queueDate) { this.queueDate = queueDate; }
    public int getLastSeq() { return lastSeq; }
    public void setLastSeq(int lastSeq) { this.lastSeq = lastSeq; }
}
