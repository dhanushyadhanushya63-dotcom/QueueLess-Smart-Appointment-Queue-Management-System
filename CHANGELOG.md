# Changelog

All notable milestones for **QueueLess – Smart Appointment & Queue Management System**.

## [1.1.0] - 2026-12-21
### Added
- MySQL 8 database schema (`database/schema.sql`) and seed script (`database/seed.sql`)
- Spring Boot REST & STOMP WebSocket frontend adapter (`js/api-adapter.js`)
- Printable digital token receipt styling and Print Slip button
- Backend API specification (`docs/BACKEND_API_SPEC.md`) and deployment guide (`docs/DEPLOYMENT.md`)
- Postman testing collection (`docs/QueueLess.postman_collection.json`)
- GitHub Actions workflow for JavaScript syntax verification
- Spring Boot backend starter skeleton under `backend/`

## [1.0.0] - 2026-12-21
### Added
- Responsive landing page (`index.html`) with live token hero card
- Role-based authentication UI (`auth.html`) with demo quick-login
- Customer Portal (`customer.html`) with slot capacity checks & live queue tracker
- Service Provider Dashboard (`provider.html`) with Call Next, Skip, Recall & service CRUD
- Admin Console (`admin.html`) with centre approvals, SVG analytics charts & CSV export
- Waiting-Room TV Display (`display.html`) with live cross-tab sync & audio chime
