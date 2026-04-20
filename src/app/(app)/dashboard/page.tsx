import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { MainDashboardShell, type GuestEventCard } from "@/components/dashboard/main-dashboard-shell";
import type { DashboardMetrics, EventRecord, GiftRegistryLink } from "@/lib/types";

function mapGiftRegistryItem(gift: any): GiftRegistryLink {
  return {
    id: gift.id,
    label: gift.label,
    platform: gift.platform as GiftRegistryLink["platform"],
    url: gift.url,
  };
}

function mapEvent(e: any): EventRecord {
  return {
    id: e.id,
    slug: e.slug,
    eventName: e.eventName,
    hostNames: e.hostNames,
    eventType: e.eventType as EventRecord["eventType"],
    startsAtISO: e.startsAtISO.toISOString(),
    durationMinutes: e.durationMinutes ?? undefined,
    maxAttendees: e.maxAttendees ?? undefined,
    invitationAccess: e.invitationAccess as EventRecord["invitationAccess"],
    timezone: e.timezone,
    coverImageUrl: e.coverImageUrl || "",
    welcomeMessage: e.welcomeMessage || "",
    pinHash: e.pinHash || "",
    livePlaybackId: e.livePlaybackId || undefined,
    replayPlaybackId: e.replayPlaybackId || undefined,
    streamState: e.streamState as EventRecord["streamState"],
    giftRegistry: Array.isArray(e.giftRegistry) ? e.giftRegistry.map(mapGiftRegistryItem) : [],
  };
}

function mapGuestEvent(record: any): GuestEventCard {
  return {
    id: record.id,
    status: record.status as GuestEventCard["status"],
    createdAt: record.createdAt.toISOString(),
    openedAt: record.openedAt?.toISOString(),
    revokedAt: record.revokedAt?.toISOString(),
    event: mapEvent(record.event),
  };
}

function mapFeaturedGuest(record: any) {
  return {
    id: record.id,
    name: record.name,
    status: record.status as string,
    createdAt: record.createdAt.toISOString(),
    openedAt: record.openedAt?.toISOString(),
    revokedAt: record.revokedAt?.toISOString(),
  };
}

function mapFeaturedMessage(record: any) {
  return {
    id: record.id,
    name: record.name,
    text: record.text,
    createdAt: record.createdAt.toISOString(),
  };
}

export default async function DashboardPage() {
  // Check for user session cookie
  const cookieStore = await cookies();
  const userId = cookieStore.get("vg_user_session")?.value;

  if (!userId) {
    redirect("/login");
  }

  // Find user by ID from session
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    // Invalid session, clear cookie and redirect to login
    cookieStore.delete("vg_user_session");
    redirect("/login");
  }

  const now = new Date();

  const [upcomingEvents, pastEvents, guestEvents] = await Promise.all([
    prisma.event.findMany({
      where: {
        organizerId: user.id,
        startsAtISO: { gte: now },
      },
      orderBy: { startsAtISO: "asc" },
      include: { giftRegistry: true },
    }),

    prisma.event.findMany({
      where: {
        organizerId: user.id,
        startsAtISO: { lt: now },
      },
      orderBy: { startsAtISO: "desc" },
      include: { giftRegistry: true },
    }),

    prisma.guest.findMany({
      where: {
        email: user.email,
      },
      include: {
        event: {
          include: {
            giftRegistry: true,
          },
        },
      },
      orderBy: { createdAt: "desc" }
    }),
  ]);

  const featuredSlug = upcomingEvents[0]?.slug ?? pastEvents[0]?.slug ?? guestEvents[0]?.event.slug ?? null;

  const featuredEventRecord = featuredSlug
    ? await prisma.event.findUnique({
        where: { slug: featuredSlug },
        include: {
          metrics: true,
          guests: true,
          messages: {
            orderBy: { createdAt: "desc" },
            take: 12,
          },
          giftRegistry: true,
        },
      })
    : null;

  const featuredEvent = featuredEventRecord ? mapEvent(featuredEventRecord) : null;

  const featuredMetrics: DashboardMetrics | null = featuredEventRecord
    ? {
        invitedCount: featuredEventRecord.guests.length,
        openedCount: featuredEventRecord.guests.filter((guest) => ["opened", "watching", "watched", "approved", "attended"].includes(guest.status)).length,
        watchingCount: featuredEventRecord.guests.filter((guest) => guest.status === "watching").length,
        watchedCount: featuredEventRecord.guests.filter((guest) => guest.status === "watched").length,
        peakConcurrent: featuredEventRecord.metrics?.peakConcurrent ?? 0,
        avgWatchMinutes: featuredEventRecord.metrics?.avgWatchMinutes ?? 0,
        giftClicks: featuredEventRecord.metrics?.giftClicks ?? 0,
        messageCount: featuredEventRecord.messages.length,
      }
    : null;

  const featuredGuests = featuredEventRecord
    ? featuredEventRecord.guests.map(mapFeaturedGuest)
    : [];

  const featuredMessages = featuredEventRecord
    ? featuredEventRecord.messages.map(mapFeaturedMessage)
    : [];

  return (
    <main className="min-h-screen bg-background p-6 lg:p-10">
      <MainDashboardShell
        user={{
          name: user.name,
          email: user.email,
          avatar: user.avatarUrl || undefined,
        }}
        upcomingEvents={upcomingEvents.map(mapEvent)}
        pastEvents={pastEvents.map(mapEvent)}
        guestEvents={guestEvents.map(mapGuestEvent)}
        featuredEvent={featuredEvent}
        featuredGuests={featuredGuests}
        featuredMetrics={featuredMetrics}
        featuredMessages={featuredMessages}
      />
    </main>
  );
}
