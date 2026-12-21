package com.queueless.repository;

import com.queueless.model.DailyTokenCounter;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DailyTokenCounterRepository extends JpaRepository<DailyTokenCounter, DailyTokenCounter.CounterKey> {
}
