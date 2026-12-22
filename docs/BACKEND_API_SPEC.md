# QueueLess – Spring Boot REST API & WebSocket Specification

This contract aligns the responsive HTML/CSS/JS frontend (`js/api-adapter.js`) with the planned **Java • Spring Boot • Spring Security • Spring Data JPA • MySQL** backend.

## Base URLs 
- **REST API**: `http://localhost:8080/api`
- **WebSocket (SockJS + STOMP)**: `http://localhost:8080/ws-queueless`
- **Auth Header**: `Authorization: Bearer <jwt>`

## 1. Authentication & Role Access

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a `CUSTOMER` or `PROVIDER` (new provider centres start as `PENDING`). |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and return JWT + user profile. |
| `GET` | `/api/auth/me` | Authenticated | Return current authenticated user profile. |

### Sample Login Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "u-cust-1",
    "name": "Dhanushya Muthumani",
    "email": "customer@queueless.app",
    "role": "CUSTOMER",
    "status": "ACTIVE"
  } 
}
```

## 2. Service Centres & Slots

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/centres?status=APPROVED` | Public | List approved service centres with live queue counts. |
| `GET` | `/api/services/{id}/slots?date=YYYY-MM-DD` | Public | Return slot capacity, booked count, and remaining count. |
| `POST` | `/api/services` | `PROVIDER` | Add a new service under the provider's centre. |
| `PATCH` | `/api/services/{id}` | `PROVIDER` | Update `active` flag or `capacityPerSlot`. |

## 3. Appointments & Live Queue

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/appointments` | `CUSTOMER` / `PROVIDER` | Validate slot capacity, increment `daily_token_counters`, create unique token. |
| `PATCH` | `/api/appointments/{id}/cancel` | `CUSTOMER` / `ADMIN` | Cancel waiting appointment and free slot capacity. |
| `POST` | `/api/centres/{id}/queue/call-next` | `PROVIDER` | Complete currently serving token and promote lowest waiting `token_seq`. |
| `PATCH` | `/api/appointments/{id}/status` | `PROVIDER` | Update status (`WAITING`, `SERVING`, `COMPLETED`, `SKIPPED`). |
| `PATCH` | `/api/centres/{id}/queue/pause` | `PROVIDER` | Pause or resume queue calls. |

### Sample Book Request
```json
{
  "centreId": "c-1",
  "serviceId": "s-1",
  "date": "2026-12-21",
  "slot": "11:00 AM",
  "notes": "General consultation"
}
```

## 4. Admin Operations

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `PATCH` | `/api/admin/centres/{id}/status` | `ADMIN` | Set centre status to `APPROVED` or `REJECTED`. |
| `PATCH` | `/api/admin/users/{id}/status` | `ADMIN` | Set user status to `ACTIVE` or `SUSPENDED`. |
| `GET` | `/api/admin/reports/summary` | `ADMIN` | Return weekly totals, status breakdown, and centre load metrics. |

## 5. STOMP WebSocket Topics

| Topic | Payload Trigger | Subscribers |
| --- | --- | --- |
| `/topic/queue/{centreId}` | `token_called`, `booking_created`, `booking_cancelled`, `queue_paused` | Customer Live Tracker, Provider Console, TV Display | 
| `/user/queue/notifications` | Personal token alerts ("You're next!", "Now serving!") | Authenticated Customer / Provider |
