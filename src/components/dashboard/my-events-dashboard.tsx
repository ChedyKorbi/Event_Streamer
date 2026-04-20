"use client";

import React from 'react';
import Link from 'next/link';
import { Event } from '.prisma/client';
import { ShareIcon, ExternalLink, Calendar, Users, Eye, ArrowRight, Plus } from 'lucide-react';
import { CreateEventModal } from './create-event-modal';

interface MyEventsDashboardProps {
  upcomingEvents: Event[];
  pastEvents: Event[];
  attendedEvents: Event[];
}

export function MyEventsDashboard({ upcomingEvents, pastEvents, attendedEvents }: MyEventsDashboardProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);

  const renderEventCard = (event: Event, type: 'organizer' | 'attendee') => (
    <Link href={type === 'organizer' ? `/dashboard/events/${event.slug}` : `/watch/${event.slug}`} key={event.id} className="event-card group hover:scale-[1.02] transition-all bg-card/50 backdrop-blur-sm border rounded-xl overflow-hidden block">
      <div className="p-4 border-b bg-muted/20 flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <h3 className="font-semibold text-lg line-clamp-1 flex-1 group-hover:text-primary transition-colors">{event.eventName}</h3>
          <span className="text-xs font-medium px-2 py-1 bg-primary/10 text-primary rounded-full shrink-0">
            {event.eventType}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" />
          <span>{new Date(event.startsAtISO).toLocaleDateString()} at {new Date(event.startsAtISO).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </div>
      <div className="p-4 bg-background/50 flex flex-col gap-4">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium">{event.maxAttendees} <span className="text-muted-foreground font-normal">Cap</span></span>
          </div>
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium capitalize">{event.invitationAccess.replace('-', ' ')}</span>
          </div>
        </div>
        <div className="pt-4 border-t border-border/50 flex justify-between items-center text-sm font-medium">
          <span className="text-muted-foreground group-hover:text-foreground transition-colors">
            {type === 'organizer' ? 'Manage Event' : 'Access Stream'}
          </span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Link>
  );

  return (
    <div className="container-lg py-8 space-y-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Events</h1>
          <p className="text-muted-foreground mt-1">Manage and access all your streamed experiences.</p>
        </div>
        <button className="btn btn-primary gap-2" onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Create Event
        </button>
      </div>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Upcoming Events
          </h2>
          {upcomingEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.map(e => renderEventCard(e, 'organizer'))}
            </div>
          ) : (
            <div className="p-8 border border-dashed rounded-xl text-center flex flex-col items-center gap-4 bg-muted/20">
              <span className="text-muted-foreground">You don't have any upcoming events scheduled.</span>
              <button className="btn btn-outline btn-sm" onClick={() => setIsCreateModalOpen(true)}>Create your first event</button>
            </div>
          )}
        </section>

        {attendedEvents.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-6">Attending</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {attendedEvents.map(e => renderEventCard(e, 'attendee'))}
            </div>
          </section>
        )}

        {pastEvents.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-6 text-muted-foreground">Past Events</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-80 mix-blend-luminosity hover:mix-blend-normal hover:opacity-100 transition-all duration-300">
              {pastEvents.map(e => renderEventCard(e, 'organizer'))}
            </div>
          </section>
        )}
      </div>

      <CreateEventModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
    </div>
  );
}