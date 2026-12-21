-- ============================================================================
-- QueueLess – Smart Appointment & Queue Management System
-- MySQL 8.0 Database Schema
-- Matches the layered Spring Boot + Spring Data JPA + Hibernate architecture
-- ============================================================================

CREATE DATABASE IF NOT EXISTS queueless_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE queueless_db;

-- ----------------------------------------------------------------------------
-- 1. Users (Customer, Service Provider, Admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('CUSTOMER', 'PROVIDER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  status ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_status (status)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. Service Centres
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS service_centres (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(60) NOT NULL,
  address VARCHAR(255) NOT NULL,
  open_hours VARCHAR(80) NOT NULL,
  rating DECIMAL(2, 1) NOT NULL DEFAULT 4.5,
  token_prefix VARCHAR(5) NOT NULL DEFAULT 'Q',
  provider_id VARCHAR(64) NOT NULL,
  status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  queue_paused BOOLEAN NOT NULL DEFAULT FALSE,
  avg_service_mins INT NOT NULL DEFAULT 10,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_centre_provider
    FOREIGN KEY (provider_id) REFERENCES users(id)
    ON DELETE RESTRICT,
  INDEX idx_centres_status (status),
  INDEX idx_centres_category (category)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Services offered by a Centre
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS services (
  id VARCHAR(64) PRIMARY KEY,
  centre_id VARCHAR(64) NOT NULL,
  name VARCHAR(140) NOT NULL,
  description TEXT,
  duration_mins INT NOT NULL DEFAULT 10,
  fee_label VARCHAR(40) NOT NULL DEFAULT 'Free',
  counter_label VARCHAR(60) NOT NULL DEFAULT 'Counter 1',
  capacity_per_slot INT NOT NULL DEFAULT 4,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_service_centre
    FOREIGN KEY (centre_id) REFERENCES service_centres(id)
    ON DELETE CASCADE,
  INDEX idx_services_centre_active (centre_id, active)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Daily Token Sequence Counters (ensures unique tokens per centre & day)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS daily_token_counters (
  centre_id VARCHAR(64) NOT NULL,
  queue_date DATE NOT NULL,
  last_seq INT NOT NULL DEFAULT 0,
  PRIMARY KEY (centre_id, queue_date),
  CONSTRAINT fk_counter_centre
    FOREIGN KEY (centre_id) REFERENCES service_centres(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. Appointments & Digital Queue Tokens
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS appointments (
  id VARCHAR(64) PRIMARY KEY,
  token_code VARCHAR(20) NOT NULL,
  token_seq INT NOT NULL,
  centre_id VARCHAR(64) NOT NULL,
  service_id VARCHAR(64) NOT NULL,
  customer_id VARCHAR(64) NULL,
  customer_name VARCHAR(120) NOT NULL,
  appointment_date DATE NOT NULL,
  slot_label VARCHAR(20) NOT NULL,
  status ENUM('WAITING', 'SERVING', 'COMPLETED', 'SKIPPED', 'CANCELLED') NOT NULL DEFAULT 'WAITING',
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_apt_centre
    FOREIGN KEY (centre_id) REFERENCES service_centres(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_apt_service
    FOREIGN KEY (service_id) REFERENCES services(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_apt_customer
    FOREIGN KEY (customer_id) REFERENCES users(id)
    ON DELETE SET NULL,
  UNIQUE KEY uq_centre_date_token (centre_id, appointment_date, token_code),
  INDEX idx_apt_queue_lookup (centre_id, appointment_date, status, token_seq),
  INDEX idx_apt_slot_capacity (service_id, appointment_date, slot_label, status),
  INDEX idx_apt_customer (customer_id, created_at)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. Notifications
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  title VARCHAR(140) NOT NULL,
  message TEXT NOT NULL,
  level ENUM('info', 'success', 'warning', 'danger') NOT NULL DEFAULT 'info',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  INDEX idx_notif_user_read (user_id, is_read, created_at)
) ENGINE=InnoDB;
