import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

import { createMagicLinkToken, hashPin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.eventGalleryItem.deleteMany({});
    await prisma.message.deleteMany({});
    await prisma.guest.deleteMany({});
    await prisma.giftRegistry.deleteMany({});
    await prisma.eventMetric.deleteMany({});
    await prisma.event.deleteMany({ where: { slug: "sophie-amin" } });
    await prisma.user.deleteMany({ where: { email: "demo.organizer@example.com" } });

    const organizer = await prisma.user.create({
      data: {
        email: "demo.organizer@example.com",
        name: "Sophie Admin",
        passwordHash: "hashed_dummy_password",
      },
    });

    const event = await prisma.event.create({
      data: {
        slug: "sophie-amin",
        organizerId: organizer.id,
        eventName: "Sophie & Amin Wedding Ceremony",
        hostNames: "Sophie & Amin",
        eventType: "wedding",
        startsAtISO: new Date("2026-09-14T15:00:00.000Z"),
        durationMinutes: 180,
        maxAttendees: 250,
        invitationAccess: "magic-link",
        timezone: "Europe/Paris",
        coverImageUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1800&q=80",
        welcomeMessage: "Thank you for joining us from wherever you are in the world. Your presence means everything to us.",
        pinHash: hashPin("2608"),
        livePlaybackId: "placeholder-live-playback-id",
        replayPlaybackId: "placeholder-replay-playback-id",
        streamState: "pre",
      },
    });

    await prisma.eventMetric.create({
      data: {
        eventId: event.id,
        peakConcurrent: 61,
        avgWatchMinutes: 47,
        giftClicks: 33,
      },
    });

    await prisma.giftRegistry.createMany({
      data: [
        { eventId: event.id, label: "Amazon Registry", platform: "amazon", url: "https://www.amazon.com/wedding/registry" },
        { eventId: event.id, label: "Zola Registry", platform: "zola", url: "https://www.zola.com/registry" },
        { eventId: event.id, label: "Honeymoon Fund", platform: "custom", url: "https://example.com/honeymoon-fund" },
      ],
    });

    const seededGuests = [
      {
        id: randomUUID(),
        name: "Nadia Rahman",
        email: "nadia@example.com",
        status: "watching",
        openedAt: new Date("2026-09-14T14:57:00.000Z"),
      },
      {
        id: randomUUID(),
        name: "Julien Martin",
        email: "julien@example.com",
        status: "opened",
        openedAt: new Date("2026-09-14T14:45:00.000Z"),
      },
      {
        id: randomUUID(),
        name: "Layla Haddad",
        email: "layla@example.com",
        status: "invited",
      },
      {
        id: randomUUID(),
        name: "David Osei",
        email: "david@example.com",
        status: "watched",
        openedAt: new Date("2026-09-14T15:40:00.000Z"),
      },
    ] as const;

    for (const guest of seededGuests) {
      await prisma.guest.create({
        data: {
          id: guest.id,
          eventId: event.id,
          name: guest.name,
          email: guest.email,
          status: guest.status,
          openedAt: "openedAt" in guest ? guest.openedAt : undefined,
          magicToken: createMagicLinkToken({
            slug: event.slug,
            guestId: guest.id,
            expiresAt: new Date("2027-09-14T15:00:00.000Z"),
          }),
        },
      });
    }

    await prisma.message.createMany({
      data: [
        {
          eventId: event.id,
          name: "Nadia Rahman",
          text: "Watching from Casablanca. You both look incredible. Congratulations!",
          createdAt: new Date("2026-09-14T14:59:00.000Z"),
        },
        {
          eventId: event.id,
          name: "Julien Martin",
          text: "What a beautiful ceremony. Sending love from Lyon.",
          createdAt: new Date("2026-09-14T15:05:00.000Z"),
        },
      ],
    });

    return NextResponse.json({ success: true, message: "Database seeded successfully!" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}