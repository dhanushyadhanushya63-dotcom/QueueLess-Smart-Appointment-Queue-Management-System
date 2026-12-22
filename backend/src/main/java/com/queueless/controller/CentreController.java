package com.queueless.controller;

import com.queueless.model.ServiceCentre;
import com.queueless.model.ServiceItem;
import com.queueless.repository.ServiceCentreRepository;
import com.queueless.repository.ServiceItemRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/centres")
public class CentreController {

    private final ServiceCentreRepository centres;
    private final ServiceItemRepository services;

    public CentreController(ServiceCentreRepository centres, ServiceItemRepository services) {
        this.centres = centres;
        this.services = services;
    }

    @GetMapping
    public List<ServiceCentre> listCentres(
            @RequestParam(defaultValue = "APPROVED") ServiceCentre.ApprovalStatus status) {
        return centres.findByStatus(status);
    }

    @GetMapping("/{centreId}/services")
    public List<ServiceItem> listServices(@PathVariable String centreId) {
        return services.findByCentreIdAndActiveTrue(centreId);
    }
}
