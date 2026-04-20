import { DashboardShell } from "@/components/dashboard/event-dashboard";
import { prisma } from "@/lib/prisma";
import type { DashboardMetrics, EventRecord, GuestRecord } from "@/lib/types";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getEventBySlug(slug: string) {
  return prisma.event.findUnique({
    where: { slug },
    include: {
      metrics: true,
      guests: true,
      galleryItems: {
        orderBy: { createdAt: "desc" },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 12,
      },
      giftRegistry: true,
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  return {
    title: event ? `${event.eventName} — Dashboard` : "Event Dashboard",
    description: event
      ? `Manage ${event.eventName}, guests, analytics, and stream settings.`
      : "Manage your event dashboard.",
  };
}

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const event = await getEventBySlug(slug);

  if (!event) {
    return (
      <div style={{ padding: "4rem", textAlign: "center", color: "white" }}>
        <h1>No Event Found</h1>
        <p>The event slug <strong>{slug}</strong> could not be found. Seed the database if you are starting fresh.</p>
        <form action="/api/dev/seed" method="GET">
          <button type="submit" style={{ marginTop: "1rem", padding: "0.5rem 1rem", cursor: "pointer", background: "#b8944d", color: "white", border: "none", borderRadius: "8px" }}>
            Seed Database
          </button>
        </form>
      </div>
    );
  }

  // Map Prisma data to frontend types (EventRecord, GuestRecord, DashboardMetrics)
  const mappedEvent: EventRecord = {
    id: event.id,
    slug: event.slug,
    eventName: event.eventName,
    hostNames: event.hostNames,
    eventType: event.eventType as any,
    startsAtISO: event.startsAtISO.toISOString(),
    durationMinutes: event.durationMinutes ?? undefined,
    maxAttendees: event.maxAttendees ?? undefined,
    invitationAccess: event.invitationAccess as "magic-link" | "anyone-with-link",
    timezone: event.timezone,
    coverImageUrl: event.coverImageUrl ?? "",
    welcomeMessage: event.welcomeMessage ?? "",
    pinHash: event.pinHash ?? "",
    livePlaybackId: event.livePlaybackId ?? undefined,
    replayPlaybackId: event.replayPlaybackId ?? undefined,
    streamState: event.streamState as "pre" | "live" | "ended",
    giftRegistry: event.giftRegistry.map(g => ({
      id: g.id,
      label: g.label,
      platform: g.platform as any,
      url: g.url
    })),
  };

  const mappedGuests: GuestRecord[] = event.guests.map(g => ({
    id: g.id,
    name: g.name,
    email: g.email ?? "",
    status: g.status as "invited" | "opened" | "watching" | "watched",
    openedAt: g.openedAt?.toISOString(),
    revokedAt: g.revokedAt?.toISOString(),
  }));

  // Construct metrics by analyzing guests + the metrics table
  const guestsStatusCounts = {
    invited: 0,
    opened: 0,
    watching: 0,
    watched: 0,
  };
  
  event.guests.forEach((g) => {
    if (g.status in guestsStatusCounts) {
      guestsStatusCounts[g.status as keyof typeof guestsStatusCounts]++;
    }
  });

  const parsedMetrics: DashboardMetrics = {
    invitedCount: event.guests.length,
    openedCount: guestsStatusCounts.opened + guestsStatusCounts.watching + guestsStatusCounts.watched,
    watchingCount: guestsStatusCounts.watching,
    watchedCount: guestsStatusCounts.watched,
    peakConcurrent: event.metrics?.peakConcurrent ?? 0,
    avgWatchMinutes: event.metrics?.avgWatchMinutes ?? 0,
    giftClicks: event.metrics?.giftClicks ?? 0,
    messageCount: await prisma.message.count({ where: { eventId: event.id } }),
  };

  return (
    <DashboardShell
      event={mappedEvent}
      guests={mappedGuests}
      metrics={parsedMetrics}
      galleryItems={event.galleryItems.map((item) => ({
        id: item.id,
        title: item.title,
        submittedBy: item.submittedBy,
        imageDataUrl: item.imageDataUrl,
        createdAt: item.createdAt.toISOString(),
      }))}
    />
  );
}
