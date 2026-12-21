# QueueLess – Project Viva Q&A Guide

1. **What problem does QueueLess solve?**
   It eliminates long, uncertain waiting times and manual paper tokens by offering online slot booking, automatic digital tokens, live queue tracking, and provider queue controls.

2. **What are the three user roles?**
   Customer (book & track tokens), Service Provider (call next, skip, manage services & capacity), and Admin (approve centres, manage users, view reports).

3. **How are duplicate token numbers prevented?**
   Each centre maintains a daily counter (`daily_token_counters`) keyed by `(centre_id, queue_date)` so every booking gets a unique token code such as `A-018`.

4. **How do real-time updates work?**
   The frontend demo uses `BroadcastChannel` + `localStorage` for instant cross-tab sync, mapped directly to Spring WebSocket + STOMP topic `/topic/queue/{centreId}` for production.

5. **How is slot overbooking prevented?**
   Before issuing a token, the system checks active bookings against `capacity_per_slot` for the selected service, date, and time slot.
