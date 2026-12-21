-- ============================================================================
-- QueueLess – Operational & Analytics SQL Queries (MySQL 8)
-- Handy for Admin Reports, Dashboards, and Project Viva Demos
-- ============================================================================

USE queueless_db;

-- 1. Live queue snapshot per approved service centre (today)
SELECT
  c.id,
  c.name AS centre_name,
  c.category,
  MAX(CASE WHEN a.status = 'SERVING' THEN a.token_code END) AS now_serving,
  SUM(CASE WHEN a.status = 'WAITING' THEN 1 ELSE 0 END) AS waiting_count,
  SUM(CASE WHEN a.status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_today,
  SUM(CASE WHEN a.status = 'WAITING' THEN 1 ELSE 0 END) * c.avg_service_mins AS est_wait_mins
FROM service_centres c
LEFT JOIN appointments a
  ON a.centre_id = c.id AND a.appointment_date = CURDATE()
WHERE c.status = 'APPROVED'
GROUP BY c.id, c.name, c.category, c.avg_service_mins
ORDER BY waiting_count DESC;

-- 2. Slot capacity check for a specific service and date
SELECT
  s.name AS service_name,
  a.slot_label,
  s.capacity_per_slot,
  COUNT(a.id) AS booked_count,
  GREATEST(0, s.capacity_per_slot - COUNT(a.id)) AS remaining_slots
FROM services s
LEFT JOIN appointments a
  ON a.service_id = s.id
 AND a.appointment_date = CURDATE()
 AND a.status <> 'CANCELLED'
WHERE s.id = 's-1'
GROUP BY s.name, a.slot_label, s.capacity_per_slot
ORDER BY a.slot_label;

-- 3. Pending service centres awaiting Admin approval
SELECT
  c.id,
  c.name AS centre_name,
  c.category,
  c.address,
  u.full_name AS provider_name,
  u.email AS provider_email
FROM service_centres c
JOIN users u ON u.id = c.provider_id
WHERE c.status = 'PENDING'
ORDER BY c.created_at ASC;

-- 4. Appointment status breakdown across all records
SELECT
  status,
  COUNT(*) AS total_tokens,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS percentage
FROM appointments
GROUP BY status
ORDER BY total_tokens DESC;

-- 5. Unread notifications for a specific customer
SELECT
  title,
  message,
  level,
  created_at
FROM notifications
WHERE user_id = 'u-cust-1' AND is_read = FALSE
ORDER BY created_at DESC;
