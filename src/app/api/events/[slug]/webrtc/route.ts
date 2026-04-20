import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

// In-memory store for signaling (replace with Redis for production)
const signalingStore: Map<string, any> = new Map();

export const dynamic = "force-dynamic";

// GET - Get signaling data for an event
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type"); // 'offer', 'answer', 'candidates'

  try {
    const event = await prisma.event.findUnique({ where: { slug } });
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const key = `${slug}:${type}`;
    const data = signalingStore.get(key);
    
    if (type?.includes("ice") && data) {
      console.log(`Retrieving ${data.length} ICE candidates for ${key}`);
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error("WebRTC GET error:", error);
    return NextResponse.json({ error: "Failed to get signaling data" }, { status: 500 });
  }
}

// POST - Store signaling data
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const body = await request.json();
  const { type, data, role } = body; // type: 'offer'|'answer'|'ice', role: 'broadcaster'|'viewer'

  try {
    const event = await prisma.event.findUnique({ where: { slug } });
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Store the signaling data
    const key = `${slug}:${type}`;
    
    if (type === "ice" || type === "ice_viewer") {
      // For ICE candidates, append each candidate to array
      const existing = signalingStore.get(key) || [];
      if (Array.isArray(data)) {
        // data is an array of candidates - filter out nulls
        const valid = data.filter((c: any) => c && (c.sdpMid || c.sdpMLineIndex !== null));
        console.log(`Storing ${valid.length} ICE candidates for ${key} (filtered from ${data.length})`);
        existing.push(...valid);
      } else if (data && typeof data === "object") {
        // single candidate object
        if (data.sdpMid || data.sdpMLineIndex !== null) {
          existing.push(data);
        }
      }
      signalingStore.set(key, existing);
    } else {
      // For offer/answer, just store
      signalingStore.set(key, data);
    }

    // Update event stream state when broadcaster starts
    if (role === "broadcaster" && type === "offer") {
      await prisma.event.update({
        where: { slug },
        data: { streamState: "live" },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("WebRTC POST error:", error);
    return NextResponse.json({ error: "Failed to store signaling data" }, { status: 500 });
  }
}

// DELETE - End stream and clear signaling data
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  try {
    const event = await prisma.event.findUnique({ where: { slug } });
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Clear all signaling data for this event
    const keysToDelete: string[] = [];
    for (const key of signalingStore.keys()) {
      if (key.startsWith(`${slug}:`)) {
        keysToDelete.push(key);
      }
    }
    keysToDelete.forEach((key) => signalingStore.delete(key));

    // Update event stream state
    await prisma.event.update({
      where: { slug },
      data: { streamState: "ended" },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("WebRTC DELETE error:", error);
    return NextResponse.json({ error: "Failed to end stream" }, { status: 500 });
  }
}
