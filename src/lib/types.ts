export type StreamState = "pre" | "live" | "ended";

export type EventType = "wedding" | "graduation" | "party" | "other";

export interface GiftRegistryLink {
  id: string;
  label: string;
  url: string;
  platform: "amazon" | "zola" | "custom";
}

export interface GuestRecord {
  id: string;
  name: string;
  email: string;
  status: "invited" | "opened" | "watching" | "watched";
  openedAt?: string;
  revokedAt?: string;
}

export interface GuestMessage {
  id: string;
  name: string;
  text: string;
  createdAt: string;
  hidden?: boolean;
}

export interface EventGalleryItem {
  id: string;
  title: string;
  submittedBy: string;
  imageDataUrl: string;
  createdAt: string;
}

export interface EventRecord {
  id: string;
  slug: string;
  eventName: string;
  hostNames: string;
  eventType: EventType;
  startsAtISO: string;
  durationMinutes?: number;
  maxAttendees?: number;
  invitationAccess?: "magic-link" | "anyone-with-link";
  timezone: string;
  coverImageUrl: string;
  welcomeMessage: string;
  pinHash: string;
  livePlaybackId?: string;
  replayPlaybackId?: string;
  streamState: StreamState;
  giftRegistry: GiftRegistryLink[];
}

export interface DashboardMetrics {
  invitedCount: number;
  openedCount: number;
  watchingCount: number;
  watchedCount: number;
  peakConcurrent: number;
  avgWatchMinutes: number;
  giftClicks: number;
  messageCount: number;
}
