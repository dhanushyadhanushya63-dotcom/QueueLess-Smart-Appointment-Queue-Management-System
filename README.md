# QueueLess – Smart Appointment & Queue Management System (Frontend)

> **Book appointments. Receive digital tokens. Track queues with less waiting.**

Responsive frontend built with **HTML5 • CSS3 • JavaScript • Bootstrap 5** for the QueueLess full-stack project, architected to plug directly into **Java • Spring Boot • Spring Security • MySQL • Spring WebSocket (STOMP)**.

## Pages Included

| File | Description |
| --- | --- |
| `index.html` | Landing page with live synced `NOW SERVING` / `YOUR TOKEN` hero card, Problem & Solution, 3 Roles, 5 Core Modules, 5-step workflow, Tech Stack, and approved centres snapshot. |
| `auth.html` | Login & Registration UI with role switcher (`Customer`, `Service Provider`, `Admin`), password visibility toggle, strength indicator, provider centre registration fields, and one-click demo buttons. |
| `customer.html` | Customer Portal — search/filter centres, book slots with live capacity checks, auto-generated digital token modal, Live Queue Tracker, booking history with cancellation, and notifications. |
| `provider.html` | Service Provider Dashboard — Live Queue Console (`Call Next Token`, `Complete`, `Skip`, `Recall`, `Pause/Resume`), walk-in token issuer, appointments manager, and service/slot capacity CRUD. |
| `admin.html` | Admin Console — platform KPIs, live multi-centre queue monitor, approve/reject pending service centres, manage users/providers, native SVG analytics charts, and CSV report export. |
| `display.html` | Live Waiting-Room TV Display — dark full-screen board showing `NOW SERVING` and `NEXT IN QUEUE` tokens across all centres with optional audio chime. |

## How to Run Locally

No build step required! Just open `index.html` in a browser, **or** serve the folder with any static server (recommended so `BroadcastChannel` real-time cross-tab sync works reliably across every browser):

```powershell
# Option 1: Node.js (npx serve)
npx serve . -l 5500

# Option 2: VS Code Live Server extension
# Right-click index.html -> "Open with Live Server"
```

Then open `http://localhost:5500` in your browser.

> **Tip for Live Demo:** Open `customer.html`, `provider.html`, and `display.html` in separate tabs side-by-side. Clicking **Call Next Token** in the Provider Dashboard updates the Customer Tracker and TV Display instantaneously (simulating Spring WebSocket + STOMP).

## Demo Credentials

All seeded demo accounts use password: `password123`

| Role | Email | Default View |
| --- | --- | --- |
| **Customer** | `customer@queueless.app` | `customer.html` |
| **Service Provider** | `provider@queueless.app` | `provider.html` |
| **Admin** | `admin@queueless.app` | `admin.html` |

## Spring Boot Backend Integration Guide

The centralized store in `js/store.js` already exposes `QLStore.CONFIG`:

```js
const CONFIG = {
  USE_BACKEND_API: false,
  API_BASE_URL: 'http://localhost:8080/api',
  WS_ENDPOINT: 'http://localhost:8080/ws-queueless'
};
```

Suggested REST & STOMP endpoint mapping when connecting your Spring Boot backend:

| Frontend Function (`js/store.js`) | Suggested Backend Endpoint |
| --- | --- |
| `login()` | `POST /api/auth/login` |
| `register()` | `POST /api/auth/register` |
| `getSlotAvailability()` | `GET /api/services/{id}/slots?date=YYYY-MM-DD` |
| `bookAppointment()` | `POST /api/appointments` |
| `cancelAppointment()` | `PATCH /api/appointments/{id}/cancel` |
| `callNextToken()` | `POST /api/centres/{id}/queue/call-next` |
| `updateAppointmentStatus()` | `PATCH /api/appointments/{id}/status` |
| `addService()` / toggle / capacity | `POST /api/services`, `PATCH /api/services/{id}` |
| `setCentreStatus()` | `PATCH /api/admin/centres/{id}/status` |
| `setUserStatus()` | `PATCH /api/admin/users/{id}/status` |
| Live Sync (`BroadcastChannel`) | STOMP topic `/topic/queue/{centreId}` |

## Project Structure

```text
├── index.html
├── auth.html
├── customer.html
├── provider.html
├── admin.html
├── display.html
├── README.md
├── backend/          # Spring Boot 3 starter (Maven, JPA entities, repos, STOMP WS)
├── database/
│   ├── schema.sql    # MySQL 8 schema for users, centres, services, tokens & alerts
│   └── seed.sql      # Sample MySQL seed records matching frontend demo
├── docs/
│   ├── BACKEND_API_SPEC.md  # REST API & STOMP WebSocket contract
│   └── DEPLOYMENT.md        # GitHub Pages / Netlify / VS Code guide
├── css/
│   └── styles.css
└── js/
    ├── data.js        # Initial seed dataset
    ├── store.js       # Centralized state, localStorage & cross-tab live sync
    ├── api-adapter.js # Spring Boot REST & STOMP WebSocket client scaffold
    ├── ui.js          # Brand SVG logo, toasts, badges, audio chime
    ├── auth.js        # Login & registration controller
    ├── customer.js    # Customer portal & live tracker controller
    ├── provider.js    # Provider queue console & service CRUD controller
    ├── admin.js       # Admin console, SVG charts & CSV export controller
    └── display.js     # Waiting-room TV display controller
```

## Recent Enhancements
- Offline SVG Digital Token Pass (`js/qr-pass.js`) in booking confirmation modal
- 1–5 Star Service Feedback & Rating modal (`js/feedback.js`)
- Live English / தமிழ் (Tamil) toggle (`js/i18n.js`) on the landing page
- Dark Mode theme toggle across dashboards

## Team Contributors

| Member | GitHub | Primary Module |
| --- | --- | --- |
| **Dhanushya M** | [@dhanushyadhanushya63-dotcom](https://github.com/dhanushyadhanushya63-dotcom) | Frontend UI, Live Queue Sync, TV Display, Docs & Integration |
| **Devasri** | [@devasri30anandhababu-dotcom](https://github.com/devasri30anandhababu-dotcom) | Spring Boot Backend (`backend/`), Controllers, Security & Queue Service |
| **Dhivya Murugesan** | [@dhivyamurugesan20](https://github.com/dhivyamurugesan20) | MySQL Database (`database/`), Schema, Seed Data, Views & Indexes |
