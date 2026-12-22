USE queueless_db;

CREATE OR REPLACE VIEW v_today_queue_summary AS
SELECT c.id AS centre_id, c.name AS centre_name, c.category,
       MAX(CASE WHEN a.status = 'SERVING' THEN a.token_code END) AS now_serving,
       SUM(CASE WHEN a.status = 'WAITING' THEN 1 ELSE 0 END) AS waiting_count,
       SUM(CASE WHEN a.status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_count
FROM service_centres c
LEFT JOIN appointments a ON a.centre_id = c.id AND a.appointment_date = CURDATE()
WHERE c.status = 'APPROVED'
GROUP BY c.id, c.name, c.category;
