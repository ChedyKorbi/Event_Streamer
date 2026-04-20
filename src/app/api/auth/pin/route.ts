import { NextRequest, NextResponse } from "next/server";

import { createSessionToken, getSessionCookieName, hashPin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { clearPinFailures, getPinRateLimitStatus, registerPinFailure } from "@/lib/rate-limit";

function getClientAddress(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() ?? "unknown";
  }

  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const body = await request.json().catch(() => null);

  const slug = typeof body?.slug === "string" ? body.slug.trim().toLowerCase() : "";
  const pin = typeof body?.pin === "string" ? body.pin.trim() : "";
  const displayName =
    typeof body?.displayName === "string" && body.displayName.trim().length > 0
      ? body.displayName.trim().slice(0, 40)
      : "Guest";

  if (!slug || !/^\d{4,6}$/.test(pin)) {
    return NextResponse.json(
      { error: "Please provide a valid event and a 4 to 6 digit PIN." },
      { status: 400 }
    );
  }

  const event = await prisma.event.findUnique({
    where: { slug },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const attemptKey = `${getClientAddress(request)}:${slug}`;
  const lockStatus = getPinRateLimitStatus(attemptKey);

  if (lockStatus.isBlocked) {
    return NextResponse.json(
      {
        error: "Too many attempts. Try again in 15 minutes.",
        retryAfterSeconds: lockStatus.retryAfterSeconds,
      },
      {
        status: 429,
      }
    );
  }

  const isPinValid = hashPin(pin) === event.pinHash;

  if (!isPinValid) {
    const updatedStatus = registerPinFailure(attemptKey);

    if (updatedStatus.isBlocked) {
      return NextResponse.json(
        {
          error: "Too many attempts. Try again in 15 minutes.",
          retryAfterSeconds: updatedStatus.retryAfterSeconds,
        },
        {
          status: 429,
        }
      );
    }

    return NextResponse.json(
      {
        error: "Incorrect PIN.",
      },
      {
        status: 401,
      }
    );
  }

  clearPinFailures(attemptKey);

  const sessionToken = await createSessionToken({
    slug,
    guestName: displayName,
    mode: "pin",
  });

  const response = NextResponse.json({ ok: true, guestName: displayName });

  response.cookies.set(getSessionCookieName(slug), sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60,
    path: "/",
  });

  return response;
}
