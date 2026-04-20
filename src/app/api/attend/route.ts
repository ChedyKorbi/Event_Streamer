import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

import { createMagicLinkToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { slug, name, email } = await req.json();

    if (!slug || !name || !email) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find the event
    const event = await prisma.event.findUnique({
      where: { slug },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Check if guest already exists
    const existingGuest = await prisma.guest.findFirst({
      where: {
        eventId: event.id,
        email,
      },
    });

    if (existingGuest) {
      return NextResponse.json({ success: true, guest: existingGuest, message: "Already registered" });
    }

    // Create the guest
    const guestId = randomUUID();
    const guest = await prisma.guest.create({
      data: {
        id: guestId,
        eventId: event.id,
        name,
        email,
        status: "approved", // auto approve for now
        magicToken: createMagicLinkToken({
          slug: event.slug,
          guestId,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        }),
      },
    });

    return NextResponse.json({ success: true, guest });
  } catch (error) {
    console.error("Error attending event:", error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
