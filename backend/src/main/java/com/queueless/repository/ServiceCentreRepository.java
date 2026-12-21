package com.queueless.repository;

import com.queueless.model.ServiceCentre;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ServiceCentreRepository extends JpaRepository<ServiceCentre, String> {
    List<ServiceCentre> findByStatus(ServiceCentre.ApprovalStatus status);
}
