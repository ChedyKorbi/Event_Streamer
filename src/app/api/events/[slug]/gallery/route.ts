import { NextRequest, NextResponse } from "next/server";

import { getSessionCookieName, verifyMagicLinkToken, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function resolveAuthorizedViewer(request: NextRequest, slug: string, magicToken?: string) {
  const sessionCookie = request.cookies.get(getSessionCookieName(slug))?.value;

  if (sessionCookie) {
    const session = await verifySessionToken(sessionCookie);

    if (session?.slug === slug) {
      return session.guestName;
    }
  }

  if (!magicToken) {
    return null;
  }

  const payload = verifyMagicLinkToken(magicToken, slug);

  if (!payload) {
    return null;
  }

  const guest = await prisma.guest.findFirst({
    where: {
      id: payload.guestId,
      event: {
        slug,
      },
      revokedAt: null,
    },
  });

  return guest?.name ?? null;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      galleryItems: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  return NextResponse.json({
    items: event.galleryItems,
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const body = await request.json().catch(() => null);

  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const imageDataUrl = typeof body?.imageDataUrl === "string" ? body.imageDataUrl.trim() : "";

  if (!title || !imageDataUrl) {
    return NextResponse.json({ error: "Missing screenshot title or image." }, { status: 400 });
  }

  const event = await prisma.event.findUnique({
    where: { slug },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const viewerName = await resolveAuthorizedViewer(request, slug, typeof body?.magicToken === "string" ? body.magicToken : undefined);

  if (!viewerName) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const galleryItem = await prisma.eventGalleryItem.create({
    data: {
      eventId: event.id,
      title,
      submittedBy: viewerName,
      imageDataUrl,
    },
  });

  return NextResponse.json({ success: true, item: galleryItem });
}
