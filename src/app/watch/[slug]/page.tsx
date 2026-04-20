import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

import { GuestPortal } from "@/components/watch/guest-portal";
import { PinGate } from "@/components/watch/pin-gate";
import { verifyMagicLinkToken, verifySessionToken, getSessionCookieName } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { EventRecord, GuestMessage } from "@/lib/types";

interface WatchPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    token?: string | string[];
    state?: string | string[];
  }>;
}

function readSearchParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

function mapEvent(event: any): EventRecord {
  return {
    id: event.id,
    slug: event.slug,
    eventName: event.eventName,
    hostNames: event.hostNames,
    eventType: event.eventType,
    startsAtISO: event.startsAtISO.toISOString(),
    durationMinutes: event.durationMinutes ?? undefined,
    maxAttendees: event.maxAttendees ?? undefined,
    invitationAccess: event.invitationAccess,
    timezone: event.timezone,
    coverImageUrl: event.coverImageUrl ?? "",
    welcomeMessage: event.welcomeMessage ?? "",
    pinHash: event.pinHash ?? "",
    livePlaybackId: event.livePlaybackId ?? undefined,
    replayPlaybackId: event.replayPlaybackId ?? undefined,
    streamState: event.streamState,
    giftRegistry: event.giftRegistry.map((gift: any) => ({
      id: gift.id,
      label: gift.label,
      platform: gift.platform,
      url: gift.url,
    })),
  };
}

function mapMessage(message: any): GuestMessage {
  return {
    id: message.id,
    name: message.name,
    text: message.text,
    createdAt: message.createdAt.toISOString(),
    hidden: message.isHidden,
  };
}

export default async function WatchPage({ params, searchParams }: WatchPageProps) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const token = readSearchParam(resolvedSearchParams?.token);
  const state = readSearchParam(resolvedSearchParams?.state);

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      giftRegistry: true,
      messages: {
        orderBy: { createdAt: "asc" },
      },
      guests: true,
    },
  });

  if (!event) {
    notFound();
  }

  const streamState = (state && ["pre", "live", "ended"].includes(state) ? state : event.streamState) as EventRecord["streamState"];

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(getSessionCookieName(slug))?.value;
  const sessionClaims = sessionCookie ? await verifySessionToken(sessionCookie) : null;
  const hasPinOrSessionAccess = sessionClaims?.slug === slug;

  let magicGuestName: string | null = null;
  let hasMagicAccess = false;

  if (token) {
    const tokenPayload = verifyMagicLinkToken(token, slug);

    if (!tokenPayload) {
      redirect(`/watch/${slug}/invalid`);
    }

    const guest = event.guests.find((item) => item.id === tokenPayload.guestId);

    if (!guest || guest.revokedAt) {
      redirect(`/watch/${slug}/invalid`);
    }

    magicGuestName = guest.name;
    hasMagicAccess = true;
  }

  if (!hasPinOrSessionAccess && !hasMagicAccess) {
    const eventRecord = mapEvent(event);

    return (
      <PinGate
        slug={eventRecord.slug}
        hostNames={eventRecord.hostNames}
        eventName={eventRecord.eventName}
        startsAtISO={eventRecord.startsAtISO}
        timezone={eventRecord.timezone}
        coverImageUrl={eventRecord.coverImageUrl}
      />
    );
  }

  const viewerName = magicGuestName ?? sessionClaims?.guestName ?? "Guest";
  const accessMode = magicGuestName ? "magic" : "pin";
  const eventRecord = mapEvent(event);

  return (
    <GuestPortal
      event={{ ...eventRecord, streamState }}
      initialMessages={event.messages.map(mapMessage)}
      viewerName={viewerName}
      accessMode={accessMode}
      requiresSessionSync={hasMagicAccess && !hasPinOrSessionAccess}
      magicToken={token}
    />
  );
}
