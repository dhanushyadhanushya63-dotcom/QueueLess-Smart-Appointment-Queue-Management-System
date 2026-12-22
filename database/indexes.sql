USE queueless_db;

CREATE INDEX idx_centres_provider ON service_centres(provider_id);
CREATE INDEX idx_services_counter ON services(counter_label);
CREATE INDEX idx_appointments_date_status ON appointments(appointment_date, status);
CREATE INDEX idx_notifications_level ON notifications(level, is_read);
