package com.queueless.service;

import com.queueless.model.Appointment;
import com.queueless.model.ServiceCentre;
import com.queueless.model.ServiceItem;
import com.queueless.repository.AppointmentRepository;
import com.queueless.repository.ServiceCentreRepository;
import com.queueless.repository.ServiceItemRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;


@Service
public class QueueService {

    private final AppointmentRepository appointments;
    private final ServiceCentreRepository centres;
    private final ServiceItemRepository services;
    private final SimpMessagingTemplate messaging;

    public QueueService(AppointmentRepository appointments, ServiceCentreRepository centres,
                        ServiceItemRepository services, SimpMessagingTemplate messaging) {
        this.appointments = appointments;
        this.centres = centres;
        this.services = services;
        this.messaging = messaging;
    }

    @Transactional
    public Appointment callNextToken(String centreId) {
        LocalDate today = LocalDate.now();
        List<Appointment> serving = appointments
                .findByCentreIdAndAppointmentDateAndStatusOrderByTokenSeqAsc(centreId, today, Appointment.Status.SERVING);
        serving.forEach(a -> a.setStatus(Appointment.Status.COMPLETED));
        appointments.saveAll(serving);

        List<Appointment> waiting = appointments
                .findByCentreIdAndAppointmentDateAndStatusOrderByTokenSeqAsc(centreId, today, Appointment.Status.WAITING);
        if (waiting.isEmpty()) return null;

        Appointment next = waiting.get(0);
        next.setStatus(Appointment.Status.SERVING);
        Appointment saved = appointments.save(next);
        messaging.convertAndSend("/topic/queue/" + centreId, Map.of("event", "token_called", "token", saved.getTokenCode()));
        return saved;
    }
}
