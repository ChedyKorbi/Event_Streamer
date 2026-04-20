# Backend Architecture & Schema Design: Event Streamer App
**Date:** April 18, 2026
**Author:** Lead Backend Architect

## 1. High-Level Backend Strategy

Given the complete frontend context (Next.js 16.2.4 App Router), this platform is a premium B2B2C SaaS tailored for event organizers to broadcast live events to private guest lists. The backend must handle high-concurrency streaming, real-time metrics, role-based access (Organizer vs. Guest), and robust security (Magic Links, PIN gates).

### Key Technology Stack Decisions:
1. **Database:** PostgreSQL (Scalable, relational, strong integrity constraints).
2. **ORM/Query Builder:** Drizzle ORM or Prisma (Type safety end-to-end with Next.js).
3. **Authentication (Organizer):** NextAuth.js (Auth.js) or Supabase Auth (Email/password + OAuth).
4. **Authentication (Guest):** Stateless JWT magic links & bcrypt-hashed PIN verification via custom API routes (`/api/auth/pin`, `/api/auth/token`).
5. **Real-time Engine (WebSockets):** Pusher, Ably, or Supabase Realtime for live chat, viewer count metrics, and stream state triggers.
6. **Video Streaming Infrastructure:** Mux or Livepeer (RTMP ingest from OBS -> HLS/WebRTC output to guests).
7. **Email/SMS Delivery:** Resend / Twilio (for sending guest magic links and reminders).

---

## 2. Core Entities & Database Schema

We'll define the core entities using a Prisma-like schema structure.

### `User` (Organizer)
Manages the tenant/workspace.
```prisma
model User {
  id            String   @id @default(uuid())
  email         String   @unique
  passwordHash  String
  name          String
  avatarUrl     String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  events        Event[]
}
```

### `Event`
The core resource representing a broadcast.
```prisma
model Event {
  id               String   @id @default(uuid())
  slug             String   @unique
  organizerId      String
  organizer        User     @relation(fields: [organizerId], references: [id])
  
  eventName        String
  hostNames        String
  eventType        String   // "wedding" | "graduation" | "party" | "other"
  startsAtISO      DateTime
  durationMinutes  Int?
  maxAttendees     Int?
  timezone         String
  coverImageUrl    String?
  welcomeMessage   String?
  
  // Security
  invitationAccess String   @default("magic-link") // "magic-link" | "anyone-with-link"
  pinHash          String?  // Scrypt/Bcrypt hash of the event PIN

  // Stream Config
  streamState      String   @default("pre") // "pre" | "live" | "ended"
  livePlaybackId   String?  // Mux Playback ID
  streamKey        String?  // RTMP Stream Key (Hidden from frontend)
  
  // Relations
  guests           Guest[]
  messages         Message[]
  giftRegistry     GiftRegistry[]
  metrics          EventMetric?

  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
}
```

### `Guest`
Attendees invited to watch the event.
```prisma
model Guest {
  id         String   @id @default(uuid())
  eventId    String
  event      Event    @relation(fields: [eventId], references: [id])
  
  name       String
  email      String?
  phone      String?
  
  status     String   @default("invited") // "invited" | "opened" | "watching" | "watched"
  magicToken String?  @unique // Nullified or rotated if revoked
  
  openedAt   DateTime?
  revokedAt  DateTime? // Soft-ban / revocation

  createdAt  DateTime @default(now())
}
```

### `Message`
Real-time guestbook/chat messages.
```prisma
model Message {
  id         String   @id @default(uuid())
  eventId    String
  event      Event    @relation(fields: [eventId], references: [id])
  
  guestId    String?  // Null if sent by Organizer
  name       String   // Denormalized for fast reads
  text       String
  isHidden   Boolean  @default(false) // Moderation flag
  
  createdAt  DateTime @default(now())
}
```

### `GiftRegistry` (Optional - One-to-Many form Event)
```prisma
model GiftRegistry {
  id        String  @id @default(uuid())
  eventId   String
  event     Event   @relation(fields: [eventId], references: [id])
  
  label     String
  url       String
  platform  String  // "amazon" | "zola" | "custom"
}
```

### `EventMetric` (Analytics)
Periodically aggregated or incremented via Redis/Cache.
```prisma
model EventMetric {
  id               String @id @default(uuid())
  eventId          String @unique
  event            Event  @relation(fields: [eventId], references: [id])
  
  peakConcurrent   Int    @default(0)
  avgWatchMinutes  Int    @default(0)
  giftClicks       Int    @default(0)
}
```

*(Note: Transient real-time metrics like `watchingCount` should live in an in-memory datastore like Redis to prevent hammering the DB, and only flush to Postgres upon stream end).*

---

## 3. Required API Endpoints

Using Next.js Route Handlers (`app/api/...`), we should structure the backend into RESTful domains or Server Actions.

### A. Auth & Verification (Public / Guests)
- `POST /api/auth/pin` - Verifies the event PIN against `Event.pinHash`. Returns a short-lived session cookie/JWT.
- `POST /api/auth/token` - Validates the `?token=` parameter (Magic Link) from URL, updates `Guest.status` to `opened`, and sets a secure guest session.

### B. Dashboard & Organizer (Protected routes)
- `GET /api/dashboard/events` - Fetch all events for the logged-in Organizer.
- `POST /api/dashboard/events` - Create a new event, provisions a Mux Stream Key, returns `Event`.
- `PATCH /api/dashboard/events/:id` - Update settings (welcome message, access rules).
- `GET /api/dashboard/events/:id/metrics` - Fetch timeseries data, aggregation of `Guest` statuses.

### C. Guest Management (Protected routes)
- `POST /api/dashboard/events/:id/guests/import` - Bulk upload CSV, parses emails, inserts into `Guest`, triggers Resend to dispatch magic links.
- `PATCH /api/dashboard/events/:id/guests/:id/revoke` - Kills the guest's magic link and drops their WebSocket connection.

### D. Stream Controls (Protected routes)
- `POST /api/dashboard/events/:id/stream/start` - Communicates with Mux API to transition state, updates `Event.streamState` to `live`, triggers a WebSocket event to all connected guests to transition from the "Waiting Room" to the "Live Player".
- `POST /api/dashboard/events/:id/stream/end` - Transitions state to `ended`, flushes Redis metrics to `EventMetric`.

### E. Real-Time Interaction (Guest + Organizer)
- `POST /api/events/:slug/messages` - Submits a guestbook message, performs spam/profanity check, persists to DB, broadcasts via Pusher/Ably to all viewers.
- `POST /api/events/:slug/metrics/heartbeat` - Called every 30s by guest players. Updates `watching` status in Redis to maintain concurrent viewer counts.

---

## 4. Key Architectural Considerations

1. **Guest State Machine:** A guest transitions from `invited` -> `opened` -> `watching` (active heartbeat) -> `watched` (stream ended). The transition from `opened` to `watching` requires high frequency updates, necessitating Redis.
2. **Video Provider Webhooks:** We must expose a webhook endpoint (e.g., `POST /api/webhooks/mux`) to listen for stream disconnects, health warnings, or automated VOD ready states so the backend stays in sync with the actual ingestion status.
3. **Edge Capabilities:** The `/watch/[slug]` middleware should execute at the Edge to evaluate PIN validations and Magic Links instantly, preventing an invalid guest from ever hitting the React server rendering engine.