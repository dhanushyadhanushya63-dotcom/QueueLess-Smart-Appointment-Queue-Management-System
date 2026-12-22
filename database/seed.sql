-- ============================================================================
-- QueueLess – Sample Seed Data (MySQL)
-- Matches the frontend demo records in js/data.js
-- Note: Replace password_hash values with BCrypt hashes in Spring Security.
-- ============================================================================

USE queueless_db;

INSERT INTO users (id, full_name, email, phone, password_hash, role, status) VALUES
  ('u-cust-1', 'Dhanushya Muthumani', 'customer@queueless.app', '+91 98401 22310', '$2a$10$demoPlaceholderHashCustomer001', 'CUSTOMER', 'ACTIVE'),
  ('u-cust-2', 'Priya Dharshini', 'priya@example.com', '+91 97890 44120', '$2a$10$demoPlaceholderHashCustomer002', 'CUSTOMER', 'ACTIVE'),
  ('u-prov-1', 'Dr. Ramesh Babu', 'provider@queueless.app', '+91 98400 77812', '$2a$10$demoPlaceholderHashProvider001', 'PROVIDER', 'ACTIVE'),
  ('u-prov-2', 'Suresh Nair', 'suresh.bank@queueless.app', '+91 98412 66401', '$2a$10$demoPlaceholderHashProvider002', 'PROVIDER', 'ACTIVE'),
  ('u-prov-3', 'Kavitha Selvam', 'kavitha.civic@queueless.app', '+91 94455 31209', '$2a$10$demoPlaceholderHashProvider003', 'PROVIDER', 'ACTIVE'),
  ('u-prov-4', 'Vikram Dev', 'vikram@techhub.in', '+91 99621 55418', '$2a$10$demoPlaceholderHashProvider004', 'PROVIDER', 'ACTIVE'),
  ('u-admin-1', 'Anitha Krishnan', 'admin@queueless.app', '+91 98400 00100', '$2a$10$demoPlaceholderHashAdmin00001', 'ADMIN', 'ACTIVE');

INSERT INTO service_centres (id, name, category, address, open_hours, rating, token_prefix, provider_id, status, avg_service_mins) VALUES
  ('c-1', 'CityCare Multispecialty Clinic', 'Healthcare', '42 Anna Salai, Teynampet, Chennai', '08:30 AM – 08:00 PM', 4.8, 'A', 'u-prov-1', 'APPROVED', 8),
  ('c-2', 'Metro National Bank – Main Branch', 'Banking', '15 Mount Road, Guindy, Chennai', '09:30 AM – 04:30 PM', 4.5, 'B', 'u-prov-2', 'APPROVED', 10),
  ('c-3', 'Civic Seva Kendra – Zone 4', 'Government', '88 Velachery Main Rd, Chennai', '09:00 AM – 05:30 PM', 4.6, 'G', 'u-prov-3', 'APPROVED', 12),
  ('c-4', 'Aura Grooming & Wellness Studio', 'Salon & Care', '12 2nd Avenue, Besant Nagar, Chennai', '10:00 AM – 09:00 PM', 4.9, 'S', 'u-prov-2', 'APPROVED', 15),
  ('c-5', 'TechCare Authorized Service Hub', 'Electronics', '104 OMR IT Expressway, Perungudi', '10:00 AM – 07:00 PM', 4.4, 'T', 'u-prov-4', 'PENDING', 15);

INSERT INTO services (id, centre_id, name, description, duration_mins, fee_label, counter_label, capacity_per_slot, active) VALUES
  ('s-1', 'c-1', 'General Physician Consultation', 'Routine checkup, fever, blood pressure & prescription review.', 10, 'INR 300', 'Counter 1', 4, TRUE),
  ('s-2', 'Health Lab & Blood Test', 'Fasting sugar, lipid profile, CBC and rapid diagnostics.', 8, 'INR 450', 'Counter 2', 5, TRUE),
  ('s-3', 'KYC & Account Services', 'Address updates, new account opening & passbook issuance.', 12, 'Free', 'Desk 3', 4, TRUE),
  ('s-4', 'Loan & Advisory Desk', 'Education, home & personal loan document verification.', 20, 'Free', 'Desk 1', 2, TRUE),
  ('s-5', 'Certificate & ID Verification', 'Income, community certificate & digital ID corrections.', 12, 'INR 60', 'Window 4', 5, TRUE),
  ('s-6', 'Precision Haircut & Styling', 'Personalized styling session with senior stylist.', 25, 'INR 400', 'Chair 2', 3, TRUE);

INSERT INTO daily_token_counters (centre_id, queue_date, last_seq) VALUES
  ('c-1', CURDATE(), 18),
  ('c-2', CURDATE(), 11),
  ('c-3', CURDATE(), 7);

INSERT INTO appointments (id, token_code, token_seq, centre_id, service_id, customer_id, customer_name, appointment_date, slot_label, status, notes) VALUES
  ('apt-103', 'A-014', 14, 'c-1', 's-1', 'u-cust-2', 'Priya Dharshini', CURDATE(), '10:30 AM', 'SERVING', 'Annual checkup'),
  ('apt-107', 'A-018', 18, 'c-1', 's-1', 'u-cust-1', 'Dhanushya Muthumani', CURDATE(), '11:00 AM', 'WAITING', 'General consultation'),
  ('apt-201', 'B-009', 9, 'c-2', 's-3', 'u-cust-2', 'Priya Dharshini', CURDATE(), '10:30 AM', 'SERVING', 'KYC renewal');

INSERT INTO notifications (id, user_id, title, message, level, is_read) VALUES
  ('n-1', 'u-cust-1', 'Token A-018 Confirmed', 'Your appointment at CityCare Multispecialty Clinic is confirmed for 11:00 AM today.', 'info', FALSE),
  ('n-4', 'u-admin-1', 'Pending Centre Approval', 'TechCare Authorized Service Hub awaits your review.', 'warning', FALSE);
