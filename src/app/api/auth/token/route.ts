import { NextRequest, NextResponse } from "next/server";

import {
  createSessionToken,
  getSessionCookieName,
  verifyMagicLinkToken,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const body = await request.json().catch(() => null);

  const slug = typeof body?.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const token = typeof body?.token === "string" ? body.token.trim() : "";

  if (!slug || !token) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const event = await prisma.event.findUnique({
    where: { slug },
    include: { guests: true },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const payload = verifyMagicLinkToken(token, slug);

  if (!payload) {
    return NextResponse.json({ error: "Invalid or expired invitation link." }, { status: 401 });
  }

  const guest = event.guests.find((item) => item.id === payload.guestId);

  if (!guest || guest.revokedAt) {
    return NextResponse.json({ error: "This invitation has been revoked." }, { status: 401 });
  }

  const sessionToken = await createSessionToken({
    slug,
    guestName: guest.name,
    guestId: guest.id,
    mode: "magic",
  });

  const response = NextResponse.json({ ok: true, guestName: guest.name });

  response.cookies.set(getSessionCookieName(slug), sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60,
    path: "/",
  });

  return response;
}
