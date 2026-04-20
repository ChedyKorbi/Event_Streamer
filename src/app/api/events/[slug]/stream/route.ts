import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const body = await request.json().catch(() => null);

  const streamState =
    typeof body?.streamState === "string" && ["pre", "live", "ended"].includes(body.streamState)
      ? body.streamState
      : undefined;
  const livePlaybackId = typeof body?.livePlaybackId === "string" ? body.livePlaybackId : undefined;
  const replayPlaybackId = typeof body?.replayPlaybackId === "string" ? body.replayPlaybackId : undefined;

  const event = await prisma.event.findUnique({ where: { slug } });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const updatedEvent = await prisma.event.update({
    where: { slug },
    data: {
      streamState: streamState ?? event.streamState,
      livePlaybackId: livePlaybackId ?? event.livePlaybackId,
      replayPlaybackId: replayPlaybackId ?? event.replayPlaybackId,
    },
  });

  return NextResponse.json({ success: true, event: updatedEvent });
}
