import { createMagicLinkToken, hashPin } from "@/lib/auth";
import type { DashboardMetrics, EventRecord, GuestMessage, GuestRecord, StreamState } from "@/lib/types";

const EVENTS: EventRecord[] = [
  {
    id: "evt_1",
    slug: "sophie-amin",
    eventName: "Sophie & Amin Wedding Ceremony",
    hostNames: "Sophie & Amin",
    eventType: "wedding",
    startsAtISO: "2026-09-14T15:00:00.000Z",
    durationMinutes: 180,
    maxAttendees: 250,
    invitationAccess: "magic-link",
    timezone: "Europe/Paris",
    coverImageUrl:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1800&q=80",
    welcomeMessage:
      "Thank you for joining us from wherever you are in the world. Your presence means everything to us.",
    pinHash: hashPin("2608"),
    livePlaybackId: "placeholder-live-playback-id",
    replayPlaybackId: "placeholder-replay-playback-id",
    streamState: "pre",
    giftRegistry: [
      {
        id: "gift_1",
        label: "Amazon Registry",
        platform: "amazon",
        url: "https://www.amazon.com/wedding/registry",
      },
      {
        id: "gift_2",
        label: "Zola Registry",
        platform: "zola",
        url: "https://www.zola.com/registry",
      },
      {
        id: "gift_3",
        label: "Honeymoon Fund",
        platform: "custom",
        url: "https://example.com/honeymoon-fund",
      },
    ],
  },
];

const GUESTS_BY_EVENT: Record<string, GuestRecord[]> = {
  "sophie-amin": [
    {
      id: "c2f0b2e1-9d7b-4d6b-b703-ef8a1d1e1111",
      name: "Nadia Rahman",
      email: "nadia@example.com",
      status: "watching",
      openedAt: "2026-09-14T14:57:00.000Z",
    },
    {
      id: "f17f3fd0-496f-4f59-a6f8-8a652c2e2222",
      name: "Julien Martin",
      email: "julien@example.com",
      status: "opened",
      openedAt: "2026-09-14T14:45:00.000Z",
    },
    {
      id: "bb4686b0-c2f4-4285-95a7-668d98c23333",
      name: "Layla Haddad",
      email: "layla@example.com",
      status: "invited",
    },
    {
      id: "90c31926-e753-4f57-bc63-a3064a1e4444",
      name: "David Osei",
      email: "david@example.com",
      status: "watched",
      openedAt: "2026-09-14T15:40:00.000Z",
    },
  ],
};

const MESSAGE_SEEDS: Record<string, GuestMessage[]> = {
  "sophie-amin": [
    {
      id: "msg_1",
      name: "Nadia Rahman",
      text: "Watching from Casablanca. You both look incredible. Congratulations!",
      createdAt: "2026-09-14T14:59:00.000Z",
    },
    {
      id: "msg_2",
      name: "Julien Martin",
      text: "What a beautiful ceremony. Sending love from Lyon.",
      createdAt: "2026-09-14T15:05:00.000Z",
    },
  ],
};

const METRICS_BY_EVENT: Record<string, DashboardMetrics> = {
  "sophie-amin": {
    invitedCount: 120,
    openedCount: 86,
    watchingCount: 54,
    watchedCount: 91,
    peakConcurrent: 61,
    avgWatchMinutes: 47,
    giftClicks: 33,
    messageCount: 142,
  },
};

export function resolveStreamState(stateOverride?: string): StreamState {
  if (stateOverride === "live" || stateOverride === "ended" || stateOverride === "pre") {
    return stateOverride;
  }

  return "pre";
}

export function getEventBySlug(slug: string): EventRecord | null {
  return EVENTS.find((event) => event.slug === slug) ?? null;
}

export function getEventSnapshot(slug: string, stateOverride?: string): EventRecord | null {
  const event = getEventBySlug(slug);

  if (!event) {
    return null;
  }

  return {
    ...event,
    streamState: stateOverride ? resolveStreamState(stateOverride) : event.streamState,
  };
}

export function getGuestsForEvent(slug: string): GuestRecord[] {
  return GUESTS_BY_EVENT[slug] ?? [];
}

export function getGuestById(slug: string, guestId: string): GuestRecord | null {
  return getGuestsForEvent(slug).find((guest) => guest.id === guestId) ?? null;
}

export function getMessageSeed(slug: string): GuestMessage[] {
  return MESSAGE_SEEDS[slug] ?? [];
}

export function getMetricsForEvent(slug: string): DashboardMetrics {
  return (
    METRICS_BY_EVENT[slug] ?? {
      invitedCount: 0,
      openedCount: 0,
      watchingCount: 0,
      watchedCount: 0,
      peakConcurrent: 0,
      avgWatchMinutes: 0,
      giftClicks: 0,
      messageCount: 0,
    }
  );
}

export function createDemoMagicLink(slug: string): string | null {
  const firstGuest = getGuestsForEvent(slug)[0];

  if (!firstGuest) {
    return null;
  }

  const token = createMagicLinkToken({
    slug,
    guestId: firstGuest.id,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return `/watch/${slug}?token=${encodeURIComponent(token)}&state=live`;
}
