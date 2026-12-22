package com.queueless.repository;

import com.queueless.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, String> {
    List<Appointment> findByCentreIdAndAppointmentDateAndStatusOrderByTokenSeqAsc(
            String centreId, LocalDate date, Appointment.Status status);

    long countByServiceIdAndAppointmentDateAndSlotLabelAndStatusNot(
            String serviceId, LocalDate date, String slotLabel, Appointment.Status status);

    List<Appointment> findByCustomerIdOrderByCreatedAtDesc(String customerId);
}
