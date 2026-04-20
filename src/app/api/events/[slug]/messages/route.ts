import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getSessionCookieName, verifyMagicLinkToken, verifySessionToken } from "@/lib/auth";

// POST /api/events/[slug]/messages - Add a guest message
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await request.json();
    const { name, text, magicToken } = body;

    if (!text?.trim()) {
      return NextResponse.json(
        { error: "Message text is required" },
        { status: 400 }
      );
    }

    // Find the event
    const event = await prisma.event.findUnique({
      where: { slug },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    // Check for valid guest session (either via pin or magic token)
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(getSessionCookieName(slug))?.value;
    let isAuthorized = false;

    console.log("[API Messages] slug:", slug, "sessionCookie:", sessionCookie ? "present" : "missing", "magicToken:", magicToken ? "present" : "missing");

    if (sessionCookie) {
      const session = await verifySessionToken(sessionCookie);
      console.log("[API Messages] Session verification result:", session ? "valid" : "invalid", "session?.slug:", session?.slug);
      if (session?.slug === slug) {
        isAuthorized = true;
      }
    }

    // If no session, check magic token
    if (!isAuthorized && magicToken) {
      console.log("[API Messages] Checking magic token fallback");
      const payload = verifyMagicLinkToken(magicToken, slug);
      console.log("[API Messages] Magic token payload:", payload);
      if (payload) {
        const guest = await prisma.guest.findFirst({
          where: {
            id: payload.guestId,
            event: { slug },
            revokedAt: null,
          },
        });
        console.log("[API Messages] Guest lookup result:", guest ? "found" : "not found");
        if (guest) {
          isAuthorized = true;
        }
      }
    }

    if (!isAuthorized) {
      console.log("[API Messages] Authorization failed");
      return NextResponse.json(
        { error: "Unauthorized - No valid session" },
        { status: 401 }
      );
    }

    // Create the message
    const message = await prisma.message.create({
      data: {
        eventId: event.id,
        name: name?.trim() || "Guest",
        text: text.trim(),
        isHidden: false,
      },
    });

    return NextResponse.json({
      id: message.id,
      name: message.name,
      text: message.text,
      createdAt: message.createdAt.toISOString(),
      hidden: message.isHidden,
    });
  } catch (error) {
    console.error("Error creating message:", error);
    return NextResponse.json(
      { error: "Failed to create message" },
      { status: 500 }
    );
  }
}

// GET /api/events/[slug]/messages - Get all messages for an event
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // Find the event
    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        messages: {
          where: { isHidden: false },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    const messages = event.messages.map((message: { id: string; name: string; text: string; createdAt: Date; isHidden: boolean }) => ({
      id: message.id,
      name: message.name,
      text: message.text,
      createdAt: message.createdAt.toISOString(),
      hidden: message.isHidden,
    }));

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}
