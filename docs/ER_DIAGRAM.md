# QueueLess – Database ER Diagram

```mermaid
erDiagram
    USERS ||--o{ SERVICE_CENTRES : "manages (provider)"
    USERS ||--o{ APPOINTMENTS : "books (customer)"
    USERS ||--o{ NOTIFICATIONS : "receives"
    SERVICE_CENTRES ||--o{ SERVICES : "offers"
    SERVICE_CENTRES ||--o{ DAILY_TOKEN_COUNTERS : "tracks"
    SERVICE_CENTRES ||--o{ APPOINTMENTS : "queues"
    SERVICES ||--o{ APPOINTMENTS : "booked for"

    USERS {
        varchar id PK
        varchar full_name
        varchar email UK
        enum role
        enum status
    }
    SERVICE_CENTRES {
        varchar id PK
        varchar name
        varchar category
        varchar token_prefix
        enum status
    }
    SERVICES {
        varchar id PK
        varchar centre_id FK
        varchar name
        int capacity_per_slot
        boolean active
    }
    APPOINTMENTS {
        varchar id PK
        varchar token_code
        int token_seq
        date appointment_date
        varchar slot_label
        enum status
    }
```
