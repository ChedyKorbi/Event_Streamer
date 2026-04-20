import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

/**
 * PATCH /api/events/[slug]/cover-image
 * Update event cover image URL (image uploaded via UploadThing first)
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("vg_user_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { slug } = await params;

    // Find the event and verify ownership
    const event = await prisma.event.findUnique({
      where: { slug },
      select: {
        id: true,
        organizerId: true,
        coverImageUrl: true,
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    if (event.organizerId !== userId) {
      return NextResponse.json(
        { error: "Not authorized to update this event" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { coverImageUrl } = body;

    if (coverImageUrl === undefined) {
      return NextResponse.json(
        { error: "coverImageUrl is required" },
        { status: 400 }
      );
    }

    // Update event with new cover URL
    const updatedEvent = await prisma.event.update({
      where: { id: event.id },
      data: { coverImageUrl: coverImageUrl || null },
      select: {
        id: true,
        slug: true,
        coverImageUrl: true,
      },
    });

    return NextResponse.json({
      success: true,
      event: updatedEvent,
    });
  } catch (error) {
    console.error("Error updating event cover:", error);
    return NextResponse.json(
      { error: "Failed to update cover image" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/events/[slug]/cover-image
 * Remove the cover image from an event (clears URL from database)
 * Note: UploadThing handles file cleanup automatically
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("vg_user_session")?.value;

    if (!userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { slug } = await params;

    // Find the event and verify ownership
    const event = await prisma.event.findUnique({
      where: { slug },
      select: {
        id: true,
        organizerId: true,
        coverImageUrl: true,
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    if (event.organizerId !== userId) {
      return NextResponse.json(
        { error: "Not authorized to update this event" },
        { status: 403 }
      );
    }

    // Update event to remove cover URL
    const updatedEvent = await prisma.event.update({
      where: { id: event.id },
      data: { coverImageUrl: null },
      select: {
        id: true,
        slug: true,
        coverImageUrl: true,
      },
    });

    return NextResponse.json({ success: true, event: updatedEvent });
  } catch (error) {
    console.error("Error deleting event cover:", error);
    return NextResponse.json(
      { error: "Failed to delete cover image" },
      { status: 500 }
    );
  }
}
