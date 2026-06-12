# AstroDesk V2 - Technical Project Notes and Architecture Documentation

This document provides a detailed breakdown of the system architecture, relational database design, client-side performance caching, and engineering tradeoffs established during the V2 upgrade of the AstroDesk CRM.

---

## Architectural Overview

AstroDesk V2 transitions the application from a single-practitioner dashboard into a multi-astrologer CRM and workspace. In this upgraded topology, consultations are linked to specific astrologers, supporting team management, workload distribution, and practitioner-specific metrics.

The overall entity relationship structure is documented below:

```mermaid
erDiagram
    Client ||--o{ Consultation : schedules
    Astrologer ||--o{ Consultation : conducts
    Client {
        string id PK
        string name
        string email
        string phone
        datetime dateOfBirth
        string birthPlace
        string zodiacSign
        string occupation
        string notes
        string tags
    }
    Astrologer {
        string id PK
        string name
        string specialization
        int experience
        string phone
        string email
        string bio
        boolean isActive
    }
    Consultation {
        string id PK
        string clientId FK
        string astrologerId FK
        string type
        string status
        datetime scheduledAt
        int durationMinutes
        float amount
        boolean paid
        string sessionNotes
        string remedies
        datetime followUpDate
    }
```

---

## Relational Database Modeling and Decisions

### 1. Database Layer: PostgreSQL on Neon Tech
To transition the system to a production-ready, cloud-native backend, the local-only SQLite instance was replaced with a serverless PostgreSQL cluster hosted on Neon Tech. Neon's connection pooling allows the application to handle multiple concurrent serverless requests without exhausting database connection limits during traffic spikes.

### 2. Multi-Practitioner Normalization
We introduced the `Astrologer` entity to decouple the practitioner from the consultation log. The schema design handles the following relationships:
- **Foreign Key Constraints**: The `Consultation` model includes an `astrologerId` field pointing to the `Astrologer` table.
- **Cascading & Retention Behavior**: To prevent database failures or loss of historical financial records, the link between consultations and astrologers uses a relation definition that preserves historical data. If an astrologer leaves the firm, they are not deleted from the database. Instead, we use a soft-deactivation flag.
- **Soft Deactivation (`isActive`)**: When `isActive` is set to `false`, the astrologer is omitted from the practitioner assignment dropdowns in the UI (preventing new bookings), but all historical revenue, consultation logs, and client assignments remain intact.

---

## Frontend Cache Layer (Stale-While-Revalidate)

To solve latency issues and improve user experience, we implemented a custom client-side caching layer in `lib/cache.ts`. This utilizes a Stale-While-Revalidate (SWR) pattern, yielding near-instant page transitions while ensuring data remains fresh.

### 1. Cache Implementation details
The caching layer (`apiCache`) operates on the following rules:
- **In-Memory Store**: A JavaScript Map serves as the cache store to store fetch responses.
- **Time-To-Live (TTL)**: Configured with a default TTL of 60 seconds. Each cache entry stores the data payload and a timestamp of when it was cached.
- **Getter/Setter Mechanics**:
  - `get(key)`: Retrieves the cached item if it exists and its age is less than the TTL. Otherwise, returns `null` to trigger a fetch.
  - `set(key, value)`: Populates the cache map and sets a fresh timestamp.
  - `clear()`: Wipes the entire cache.
  - `invalidate(key)`: Removes a specific entry by key.

### 2. SWR UI Integration Pattern
Pages like the Dashboard, Clients Directory, Consultations Log, and Analytics utilize a standard React implementation pattern:
1. Inside `useEffect`, the page first checks `apiCache.get(key)`.
2. If a cached payload is returned, state is updated instantly, and the `loading` skeleton is bypassed.
3. In the background, the page triggers an asynchronous `fetch` call to load fresh data from the server.
4. Once the server returns the fresh payload, the page state and the cache store are updated. This guarantees that any changes made by other practitioners are synced within seconds without blocking the UI with loaders on every navigation.

### 3. Cache Mutation and Invalidation
To prevent stale states when the user performs write operations, cache invalidation is triggered manually on mutations:
- **Adding a Consultation / Client**: Calling `apiCache.clear()` invalidates the cache globally, ensuring that subsequent page hits fetch fresh data.
- **Marking Sessions Paid**: In the Action Center, marking a session as paid clears the cache so that the Overview page stats, consultations log, and revenue charts instantly reflect the new financial state.

---

## Key Engineering Tradeoffs

### 1. Client-Side Computations vs Database Aggregations
- **Lifetime Value (LTV)**: Calculated by summing the `amount` fields of all `paid: true` consultations linked to a client.
- **Primary Assigned Astrologer**: Calculated by grouping a client's consultations by `astrologerId` and selecting the astrologer with the highest frequency.
- **Tradeoff Decision**: Instead of writing complex raw SQL queries with multiple joins and aggregations in the database, the server returns the client object along with its nested relation arrays (`consultations`). The frontend computes the LTV and primary astrologer dynamically.
- **Pros**: Simplifies database queries, leverages standard Prisma relations, and keeps the server logic lightweight.
- **Cons**: Can degrade performance if a single client has thousands of consultations.
- **Mitigation**: Prisma's `select` schema is restricted to fetching only necessary fields (`amount`, `paid`, `status`, `astrologer`) rather than loading complete transaction tables, keeping database payloads tiny.

### 2. Suspense Bypass for Next.js Search Parameters
- Next.js 14 App Router forces client pages using `useSearchParams` into client-side dynamic rendering during build time. This normally requires wrapping the entire page in a `<Suspense>` boundary to prevent build-time compilation warnings or compilation failures.
- **Tradeoff Decision**: We bypassed `useSearchParams()` by accessing `window.location.search` directly inside a `useEffect` hook.
- **Pros**: Bypasses compile-time dynamic pre-rendering checks, preventing build failures and reducing chunk wrapper bloat.
- **Cons**: Query parameters are only parsed client-side after mounting, which prevents pre-rendering the filtered state on the server. Since AstroDesk is an authenticated CRM dashboard, client-side mounting is the expected behavior, making this tradeoff optimal.

### 3. Action Center Alert Aggregations
- Rather than maintaining background queues or cron jobs to identify overdue follow-ups, the Action Center aggregates items dynamically:
  - Overdue follow-up targets are computed on-the-fly by querying clients whose `followUpDate` has passed but who do not have any newer consultations scheduled.
- This dynamic calculation eliminates synchronization latency between data mutation and scheduler triggers.

---

## Build System and Deployment Pipeline Optimization

### 1. Next.js Isolated Build Environments
In serverless hosting environments (like Vercel), build containers compile the application code in isolation. If the database schema changes, the compiled Prisma Client must match the current state.
- **Solution**: We updated `package.json` to prepend `prisma generate` to the build script: `"build": "prisma generate && next build"`. This guarantees that the Prisma Client is compiled and up-to-date in the environment before Next.js runs type-checks on pages.

### 2. Lock Contention on Windows Environments
During development, if a Next.js dev server is running, Windows locks the Prisma Query Engine DLL file (`query_engine-windows.dll.node`). Running `prisma generate` during this time will cause an `EPERM` permission error as Prisma tries to overwrite the locked binary.
- **Mitigation**: The development server must be stopped before initiating a build or running schema migrations locally to prevent Windows lock conflicts.
