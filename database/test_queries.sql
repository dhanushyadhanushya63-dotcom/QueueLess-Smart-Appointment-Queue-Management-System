USE queueless_db;

-- Verify row counts after running seed.sql
SELECT 'users' AS tbl, COUNT(*) AS rows_count FROM users
UNION ALL SELECT 'service_centres', COUNT(*) FROM service_centres
UNION ALL SELECT 'services', COUNT(*) FROM services
UNION ALL SELECT 'appointments', COUNT(*) FROM appointments
UNION ALL SELECT 'notifications', COUNT(*) FROM notifications;

-- Check pending centres awaiting Admin approval
SELECT id, name, category, status FROM service_centres WHERE status = 'PENDING';
