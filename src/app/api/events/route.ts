import { createHash } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const PIN_SALT = process.env.PIN_SALT ?? "virtual_guest_pin_salt";

function hashPin(pin: string): string {
  return createHash("sha256").update(`${pin}:${PIN_SALT}`).digest("hex");
}

function generatePin(): string {
  // Generate a 4-6 digit PIN
  return Math.floor(1000 + Math.random() * 90000).toString().slice(0, 6);
}

export async function POST(req: Request) {
  try {
    // Get authenticated user from session
    const cookieStore = await cookies();
    const userId = cookieStore.get("vg_user_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Find the user by ID
    const organizer = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!organizer) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const body = await req.json();
    const {
      eventName,
      eventType,
      startsAtISO,
      durationMinutes,
      maxAttendees,
    } = body;

    // Generate a basic slug
    const slug = eventName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "") + "-" + Math.random().toString(36).substring(2, 6);

    // Generate a PIN for the event
    const eventPin = generatePin();
    const pinHash = hashPin(eventPin);

    const event = await prisma.event.create({
      data: {
        slug,
        organizerId: organizer.id,
        eventName,
        hostNames: organizer.name,
        eventType,
        startsAtISO: new Date(startsAtISO),
        durationMinutes: parseInt(durationMinutes, 10),
        maxAttendees: parseInt(maxAttendees, 10),
        timezone: "UTC",
        invitationAccess: "magic-link",
        streamState: "pre",
        pinHash,
      },
    });

    // Return the PIN to the organizer (only shown once at creation)
    return NextResponse.json({ success: true, event, eventPin });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
