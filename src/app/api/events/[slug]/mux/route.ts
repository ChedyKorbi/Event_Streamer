import { NextRequest, NextResponse } from "next/server";
import Mux from "@mux/mux-node";

import { prisma } from "@/lib/prisma";

// Check if Mux credentials are configured
const MUX_TOKEN_ID = process.env.MUX_TOKEN_ID;
const MUX_TOKEN_SECRET = process.env.MUX_TOKEN_SECRET;

// Initialize Mux client only if credentials are available
const muxClient = MUX_TOKEN_ID && MUX_TOKEN_SECRET
  ? new Mux({ tokenId: MUX_TOKEN_ID, tokenSecret: MUX_TOKEN_SECRET })
  : null;

export const dynamic = "force-dynamic";

// POST /api/events/[slug]/mux - Create a new Mux live stream
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  // Check if Mux is configured
  if (!muxClient) {
    return NextResponse.json(
      { error: "Mux not configured. Please set MUX_TOKEN_ID and MUX_TOKEN_SECRET environment variables." },
      { status: 503 }
    );
  }

  try {
    const event = await prisma.event.findUnique({ where: { slug } });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    // Create a new Mux live stream
    const stream = await muxClient.video.liveStreams.create({
      playback_policy: ["public"],
      new_asset_settings: {
        playback_policy: ["public"],
      },
    });

    // Update event with stream details
    const updatedEvent = await prisma.event.update({
      where: { slug },
      data: {
        streamState: "live",
        livePlaybackId: stream.playback_ids?.[0]?.id || null,
      },
    });

    return NextResponse.json({
      success: true,
      stream: {
        id: stream.id,
        streamKey: stream.stream_key,
        playbackId: stream.playback_ids?.[0]?.id,
        status: stream.status,
        rtmpUrl: "rtmps://global-live.mux.com:443/app",
      },
      event: updatedEvent,
    });
  } catch (error: any) {
    console.error("Mux stream creation error:", error);
    const errorMessage = error?.message || "Unknown error";
    return NextResponse.json(
      { error: `Failed to create stream: ${errorMessage}` },
      { status: 500 }
    );
  }
}

// DELETE /api/events/[slug]/mux - End the Mux live stream
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  try {
    const event = await prisma.event.findUnique({ where: { slug } });

    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    // Update event stream state to ended
    const updatedEvent = await prisma.event.update({
      where: { slug },
      data: {
        streamState: "ended",
      },
    });

    return NextResponse.json({
      success: true,
      event: updatedEvent,
    });
  } catch (error) {
    console.error("Mux stream end error:", error);
    return NextResponse.json(
      { error: "Failed to end stream." },
      { status: 500 }
    );
  }
}
