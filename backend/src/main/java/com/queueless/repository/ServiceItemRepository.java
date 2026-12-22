package com.queueless.repository;

import com.queueless.model.ServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ServiceItemRepository extends JpaRepository<ServiceItem, String> {
    List<ServiceItem> findByCentreIdAndActiveTrue(String centreId);
}
