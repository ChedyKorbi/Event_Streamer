"use client";

import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { AttendEventModal } from "@/components/dashboard/attend-event-modal";
import { CreateEventModal } from "@/components/dashboard/create-event-modal";
import { GoLiveModal } from "@/components/dashboard/go-live-modal";
import { QuickActionsSection } from "@/components/dashboard/premium-sections";
import type { DashboardMetrics, EventRecord } from "@/lib/types";

type DashboardTab = "overview" | "my-events" | "invitations";

type GuestEventStatus = "invited" | "opened" | "approved" | "attended" | "watching" | "watched";

export interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
}

export interface GuestEventCard {
  id: string;
  status: GuestEventStatus;
  createdAt: string;
  openedAt?: string;
  revokedAt?: string;
  event: EventRecord;
}

interface FeaturedGuestRecord {
  id: string;
  name: string;
  status: string;
  createdAt: string;
  openedAt?: string;
  revokedAt?: string;
}

interface DashboardMessageRecord {
  id: string;
  name: string;
  text: string;
  createdAt: string;
}

interface MainDashboardShellProps {
  user: UserProfile;
  upcomingEvents: EventRecord[];
  pastEvents: EventRecord[];
  guestEvents: GuestEventCard[];
  featuredEvent?: EventRecord | null;
  featuredGuests?: FeaturedGuestRecord[];
  featuredMetrics?: DashboardMetrics | null;
  featuredMessages?: DashboardMessageRecord[];
}

const TABS: Array<{ id: DashboardTab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "my-events", label: "My Events" },
  { id: "invitations", label: "Invitations" },
];

function formatDateTime(value?: string) {
  if (!value) {
    return "";
  }

  return new Date(value).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function extractSlug(value: string) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return "";
  }

  try {
    if (trimmedValue.startsWith("http://") || trimmedValue.startsWith("https://")) {
      const parsedUrl = new URL(trimmedValue);
      const segments = parsedUrl.pathname.split("/").filter(Boolean);
      return segments.at(-1) ?? "";
    }
  } catch {
    // Fall back to slug-like parsing below.
  }

  const segments = trimmedValue.split(/[/?#]/).filter(Boolean);
  return segments.at(-1) ?? trimmedValue;
}

function isGuestEventActive(status: GuestEventStatus) {
  return status === "approved" || status === "attended" || status === "watching" || status === "watched";
}

function statusLabel(status: GuestEventStatus) {
  switch (status) {
    case "approved":
      return "Approved";
    case "attended":
      return "Attended";
    case "watching":
      return "Watching";
    case "watched":
      return "Watched";
    case "opened":
      return "Opened";
    default:
      return "Invited";
  }
}

export function MainDashboardShell({
  user,
  upcomingEvents,
  pastEvents,
  guestEvents,
  featuredEvent,
  featuredGuests = [],
  featuredMetrics,
  featuredMessages = [],
}: MainDashboardShellProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isAttendEventOpen, setIsAttendEventOpen] = useState(false);
  const [isGoLiveOpen, setIsGoLiveOpen] = useState(false);
  const [isSeedingDb, setIsSeedingDb] = useState(false);
  const [isUpdatingStream, setIsUpdatingStream] = useState(false);

  const primaryEvent = featuredEvent ?? upcomingEvents[0] ?? pastEvents[0] ?? guestEvents[0]?.event ?? null;
  const hostedTotal = upcomingEvents.length + pastEvents.length;
  const attendedTotal = guestEvents.filter((guestEvent) => isGuestEventActive(guestEvent.status)).length;
  const totalGuestVisible = featuredMetrics?.invitedCount ?? featuredGuests.length;

  const featuredActivity = useMemo(() => {
    const activityItems: Array<{ id: string; title: string; detail: string; time: string }> = [];

    featuredGuests.forEach((guest) => {
      if (guest.openedAt) {
        activityItems.push({
          id: `${guest.id}-opened`,
          title: `${guest.name} opened the invite`,
          detail: `Guest status: ${guest.status}`,
          time: guest.openedAt,
        });
      }

      if (guest.revokedAt) {
        activityItems.push({
          id: `${guest.id}-revoked`,
          title: `${guest.name} was revoked`,
          detail: "Access removed from the event",
          time: guest.revokedAt,
        });
      }

      activityItems.push({
        id: `${guest.id}-created`,
        title: `${guest.name} added to the guest list`,
        detail: statusLabel(guest.status as GuestEventStatus),
        time: guest.createdAt,
      });
    });

    featuredMessages.forEach((message) => {
      activityItems.push({
        id: message.id,
        title: `${message.name} left a message`,
        detail: message.text,
        time: message.createdAt,
      });
    });

    return activityItems
      .sort((left, right) => new Date(right.time).getTime() - new Date(left.time).getTime())
      .slice(0, 6);
  }, [featuredGuests, featuredMessages]);

  const handleAttendJoin = (value: string) => {
    const slug = extractSlug(value);

    if (!slug) {
      return;
    }

    router.push(`/watch/${slug}`);
  };

  async function handleToggleStreamState() {
    // If already live, end the stream
    if (primaryEvent?.streamState === "live") {
      setIsUpdatingStream(true);
      try {
        const response = await fetch(`/api/events/${primaryEvent.slug}/stream`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ streamState: "ended" }),
        });

        if (!response.ok) {
          throw new Error("Unable to end stream.");
        }

        router.refresh();
      } finally {
        setIsUpdatingStream(false);
      }
      return;
    }

    // Otherwise show the go live modal
    setIsGoLiveOpen(true);
  }

  async function handleConfirmGoLive() {
    if (!primaryEvent) return;
    
    setIsUpdatingStream(true);
    try {
      // Use WebRTC - just update stream state to live
      const response = await fetch(`/api/events/${primaryEvent.slug}/stream`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ streamState: "live" }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      setIsGoLiveOpen(false);
      router.refresh();
    } catch (error: any) {
      alert(error?.message || "Failed to start stream");
    } finally {
      setIsUpdatingStream(false);
    }
  }

  const handleOpenCreateEvent = () => {
    setIsCreateEventOpen(true);
  };

  async function handleSeedDatabase() {
    setIsSeedingDb(true);

    try {
      const response = await fetch("/api/dev/seed");

      if (!response.ok) {
        throw new Error("Unable to seed database.");
      }

      router.refresh();
    } finally {
      setIsSeedingDb(false);
    }
  }

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar" aria-label="Main dashboard navigation">
        <div className="sidebar-header">
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="8" fill="url(#db-logo-grad)" />
            <path
              d="M9 12L16 22L23 12"
              stroke="#09090B"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="db-logo-grad" x1="0" y1="0" x2="32" y2="32">
                <stop stopColor="#D4B97A" />
                <stop offset="1" stopColor="#B8944D" />
              </linearGradient>
            </defs>
          </svg>
          <div>
            <h1 className="sidebar-title">Virtual Guest</h1>
            <p className="sidebar-subtitle">Dashboard</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <ul>
            {TABS.map((tab) => (
              <li key={tab.id}>
                <button
                  type="button"
                  className={clsx("nav-action", activeTab === tab.id && "is-active")}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        
        <div className="sidebar-footer">
          <Link href="/dashboard/profile" className="organizer-profile" style={{ textDecoration: 'none', cursor: 'pointer' }}>
            <div className="organizer-avatar">
              {user.avatar ? (
                <Image
                  src={user.avatar}
                  alt={user.name}
                  width={40}
                  height={40}
                  className="rounded-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#b8944d] to-[#9f7e3b] text-lg font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <p className="organizer-name">{user.name}</p>
              <p className="organizer-email">{user.email}</p>
            </div>
          </Link>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="dashboard-header-premium">
          <div className="header-container">
            <div className="header-content">
              {activeTab === "overview" && (
                <>
                  <span className="header-kicker">Welcome Back</span>
                  <h1 className="header-title">Hello, {user.name.split(" ")[0]}!</h1>
                  <p className="header-subtitle">Everything you host, attend, and manage lives in one premium dashboard.</p>
                </>
              )}
              {activeTab === "my-events" && (
                <>
                  <span className="header-kicker">Your Events</span>
                  <h1 className="header-title">My Events</h1>
                  <p className="header-subtitle">Manage events you are hosting or have hosted.</p>
                </>
              )}
              {activeTab === "invitations" && (
                <>
                  <span className="header-kicker">Guest Access</span>
                  <h1 className="header-title">Invitations</h1>
                  <p className="header-subtitle">Invitations, attended events, and external streams all in one feed.</p>
                </>
              )}
            </div>
            <div className="header-actions-premium">
              <button type="button" className="btn-go-live" onClick={handleOpenCreateEvent}>
                ✨ Create Event
              </button>
              <button type="button" className="btn-go-live btn-go-live--ghost" onClick={() => setIsAttendEventOpen(true)}>
                Attend Event
              </button>
              <button type="button" className="btn-go-live btn-go-live--ghost" onClick={handleSeedDatabase} disabled={isSeedingDb}>
                {isSeedingDb ? "Seeding..." : "Seed DB"}
              </button>
              {primaryEvent ? (
                <Link href={`/dashboard/events/${primaryEvent.slug}`} className="btn-go-live" style={{ textDecoration: 'none' }}>
                  Open Featured Event
                </Link>
              ) : null}
              <button
                type="button"
                className="btn-go-live btn-go-live--ghost"
                onClick={async () => {
                  await fetch("/api/auth/logout", { method: "POST" });
                  window.location.href = "/login";
                }}
                title="Sign out"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '4px' }}>
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Logout
              </button>
            </div>
          </div>
          
          {activeTab === "overview" && (
            <div className="header-stats">
              <div className="stat-item">
                <span className="stat-number">{upcomingEvents.length}</span>
                <span className="stat-name">Upcoming Hosted</span>
              </div>
              <div className="divider"></div>
              <div className="stat-item">
                <span className="stat-number">{attendedTotal}</span>
                <span className="stat-name">Attending</span>
              </div>
              <div className="divider"></div>
              <div className="stat-item">
                <span className="stat-number">{hostedTotal}</span>
                <span className="stat-name">Total Hosted</span>
              </div>
            </div>
          )}
        </header>

        <div className="dashboard-content">
          {activeTab === "overview" ? (
            <div className="events-stack">
              <section className="quick-actions-board card-glass">
                <div className="quick-actions-board__copy">
                  <p className="stat-label">Quick actions</p>
                  <h3 className="panel-title" style={{ marginBottom: "0.5rem" }}>
                    Premium controls at the top.
                  </h3>
                  <p className="panel-sub">
                    Create new events, join with a link or QR code, or refresh the demo seed directly into MySQL.
                  </p>
                </div>
                <div className="quick-actions-board__actions">
                  <button type="button" className="btn btn-primary" onClick={handleOpenCreateEvent}>
                    ✨ Create Event
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => setIsAttendEventOpen(true)}>
                    Attend Event
                  </button>
                  <button type="button" className="btn btn-outline" onClick={handleSeedDatabase} disabled={isSeedingDb}>
                    {isSeedingDb ? "Seeding..." : "Seed DB"}
                  </button>
                </div>
              </section>

              <div className="grid-overview" style={{ gridTemplateColumns: "1fr 1fr" }}>

                {primaryEvent ? (
                  <article className="stat-card card-glass" style={{ gridColumn: "1 / -1" }}>
                    <div className="featured-event-layout">
                      <div className="featured-event-copy">
                        <p className="stat-label">Featured event</p>
                        <h3 className="panel-title" style={{ marginBottom: "0.75rem" }}>{primaryEvent.eventName}</h3>
                        <p className="panel-sub">
                          {formatDateTime(primaryEvent.startsAtISO)} · {primaryEvent.hostNames} · {primaryEvent.eventType}
                        </p>

                        <div className="featured-meta-row">
                          <span className="featured-chip">{primaryEvent.streamState}</span>
                          <span className="featured-chip">{primaryEvent.invitationAccess?.replace("-", " ") ?? "magic link"}</span>
                          <span className="featured-chip">{primaryEvent.timezone}</span>
                        </div>

                        <div className="featured-actions-row">
                          <Link href={`/dashboard/events/${primaryEvent.slug}`} className="btn btn-primary">
                            Open details
                          </Link>
                          <button type="button" className="btn" onClick={handleOpenCreateEvent}>
                            Create another event
                          </button>
                        </div>
                      </div>

                      <div className="featured-event-aside">
                        <div className="featured-metrics-grid">
                          <div className="featured-metric">
                            <span className="stat-label">Guests</span>
                            <strong>{totalGuestVisible}</strong>
                          </div>
                          <div className="featured-metric">
                            <span className="stat-label">Messages</span>
                            <strong>{featuredMetrics?.messageCount ?? featuredMessages.length}</strong>
                          </div>
                          <div className="featured-metric">
                            <span className="stat-label">Peak concurrent</span>
                            <strong>{featuredMetrics?.peakConcurrent ?? 0}</strong>
                          </div>
                          <div className="featured-metric">
                            <span className="stat-label">Avg watch min</span>
                            <strong>{featuredMetrics?.avgWatchMinutes ?? 0}</strong>
                          </div>
                        </div>

                        <div className="featured-guest-list">
                          <h4 className="mini-panel-title">Guest list</h4>
                          {featuredGuests.length > 0 ? featuredGuests.slice(0, 4).map((guest) => (
                            <div key={guest.id} className="guest-row">
                              <div>
                                <p className="guest-name">{guest.name}</p>
                                <p className="guest-meta">{formatDateTime(guest.createdAt)}</p>
                              </div>
                              <span className="featured-chip">{statusLabel(guest.status as GuestEventStatus)}</span>
                            </div>
                          )) : (
                            <p className="empty-state" style={{ margin: 0 }}>No guest activity yet.</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="featured-history-grid">
                      <div className="featured-history-panel">
                        <h4 className="mini-panel-title">Recent activity</h4>
                        {featuredActivity.length > 0 ? featuredActivity.map((item) => (
                          <div key={item.id} className="history-item">
                            <div>
                              <p className="history-title">{item.title}</p>
                              <p className="history-detail">{item.detail}</p>
                            </div>
                            <span className="history-time">{formatDateTime(item.time)}</span>
                          </div>
                        )) : (
                          <p className="empty-state" style={{ margin: 0 }}>No activity yet for this featured event.</p>
                        )}
                      </div>

                      <div className="featured-history-panel">
                        <h4 className="mini-panel-title">Event snapshot</h4>
                        <div className="snapshot-stack">
                          <div className="snapshot-item">
                            <span className="stat-label">Guest visibility</span>
                            <strong>{featuredMetrics?.invitedCount ?? featuredGuests.length}</strong>
                          </div>
                          <div className="snapshot-item">
                            <span className="stat-label">Opened links</span>
                            <strong>{featuredMetrics?.openedCount ?? 0}</strong>
                          </div>
                          <div className="snapshot-item">
                            <span className="stat-label">Watchers</span>
                            <strong>{featuredMetrics?.watchingCount ?? 0}</strong>
                          </div>
                          <div className="snapshot-item">
                            <span className="stat-label">Archived messages</span>
                            <strong>{featuredMessages.length}</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                ) : null}

                <article className="stat-card card-glass">
                  <p className="stat-label">Next Hosted Event</p>
                  {upcomingEvents.length > 0 ? (
                    <>
                      <h3 className="stat-value" style={{ fontSize: "var(--text-lg)" }}>{upcomingEvents[0].eventName}</h3>
                      <p className="stat-sub">{formatDateTime(upcomingEvents[0].startsAtISO)}</p>
                      <Link href={`/dashboard/events/${upcomingEvents[0].slug}`} className="action-link" style={{ display: "inline-block", marginTop: "1rem" }}>
                        Manage Event →
                      </Link>
                    </>
                  ) : (
                    <p className="stat-sub">No upcoming events hosted.</p>
                  )}
                </article>

                <article className="stat-card card-glass">
                  <p className="stat-label">Recent Invitation</p>
                  {guestEvents.length > 0 ? (
                    <>
                      <h3 className="stat-value" style={{ fontSize: "var(--text-lg)" }}>{guestEvents[0].event.eventName}</h3>
                      <p className="stat-sub">{formatDateTime(guestEvents[0].event.startsAtISO)}</p>
                      <Link href={`/watch/${guestEvents[0].event.slug}`} className="action-link" style={{ display: "inline-block", marginTop: "1rem" }}>
                        Go to Event →
                      </Link>
                    </>
                  ) : (
                    <p className="stat-sub">No recent invitations.</p>
                  )}
                </article>
              </div>
              <QuickActionsSection onCreateEvent={handleOpenCreateEvent} />
            </div>
          ) : null}

          {activeTab === "my-events" ? (
            <div className="events-stack">
              <h2 className="section-title">Upcoming</h2>
              {upcomingEvents.length === 0 ? (
                <p className="empty-state">No upcoming events. Get started by creating one!</p>
              ) : (
                <div className="events-list">
                  {upcomingEvents.map((event) => (
                    <Link href={`/dashboard/events/${event.slug}`} key={event.id} className="event-list-item card-glass" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem", textDecoration: "none", color: "inherit", marginBottom: "1rem" }}>
                      <div>
                        <h3 className="event-name" style={{ fontSize: "var(--text-lg)", fontWeight: 600, color: "var(--color-text-primary)" }}>{event.eventName}</h3>
                        <p className="event-date" style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)", marginTop: "0.25rem" }}>{formatDateTime(event.startsAtISO)}</p>
                      </div>
                      <span className="action-link">Manage →</span>
                    </Link>
                  ))}
                </div>
              )}

              <h2 className="section-title" style={{ marginTop: "2rem" }}>Past Events</h2>
              {pastEvents.length === 0 ? (
                <p className="empty-state">No past events yet.</p>
              ) : (
                <div className="events-list">
                  {pastEvents.map((event) => (
                    <Link href={`/dashboard/events/${event.slug}`} key={event.id} className="event-list-item card-glass" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem", textDecoration: "none", color: "inherit", marginBottom: "1rem", opacity: 0.85 }}>
                      <div>
                        <h3 className="event-name" style={{ fontSize: "var(--text-lg)", fontWeight: 600, color: "var(--color-text-primary)" }}>{event.eventName}</h3>
                        <p className="event-date" style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)", marginTop: "0.25rem" }}>{formatDateTime(event.startsAtISO)}</p>
                      </div>
                      <span className="action-link">View Stats →</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {activeTab === "invitations" ? (
            <div className="events-stack">
              <div className="invitations-summary card-glass">
                <div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>Guest Activity</h2>
                  <p className="panel-sub" style={{ marginTop: "0.5rem" }}>A single view of everything you were invited to, opened, or attended.</p>
                </div>
                <div className="invitations-summary-stats">
                  <div>
                    <strong>{guestEvents.length}</strong>
                    <span>Guest events</span>
                  </div>
                  <div>
                    <strong>{attendedTotal}</strong>
                    <span>Attending</span>
                  </div>
                </div>
              </div>

              {guestEvents.length === 0 ? (
                <p className="empty-state">No invitations yet. When someone invites you, it will appear here.</p>
              ) : (
                <div className="events-list">
                  {guestEvents.map((guestEvent) => (
                    <Link href={`/watch/${guestEvent.event.slug}`} key={guestEvent.id} className="event-list-item card-glass" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem", textDecoration: "none", color: "inherit", marginBottom: "1rem" }}>
                      <div>
                        <h3 className="event-name" style={{ fontSize: "var(--text-lg)", fontWeight: 600, color: "var(--color-text-primary)" }}>{guestEvent.event.eventName}</h3>
                        <p className="event-host" style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)", marginTop: "0.25rem" }}>Hosted by {guestEvent.event.hostNames}</p>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span className="featured-chip" style={{ display: "inline-flex", marginBottom: "0.5rem" }}>{statusLabel(guestEvent.status)}</span>
                        <p className="event-date" style={{ color: "var(--color-text-primary)", fontSize: "var(--text-sm)" }}>{formatDateTime(guestEvent.event.startsAtISO)}</p>
                        <span className="action-link" style={{ display: "block", marginTop: "0.5rem" }}>{isGuestEventActive(guestEvent.status) ? "Attend Stream →" : "Open Invite →"}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </div>

        <AttendEventModal
          isOpen={isAttendEventOpen}
          onClose={() => setIsAttendEventOpen(false)}
          onJoin={handleAttendJoin}
        />

        <GoLiveModal
          isOpen={isGoLiveOpen}
          onClose={() => setIsGoLiveOpen(false)}
          onConfirm={handleConfirmGoLive}
          eventName={primaryEvent?.eventName || "Your Event"}
          isLoading={isUpdatingStream}
        />

        <CreateEventModal isOpen={isCreateEventOpen} onClose={() => setIsCreateEventOpen(false)} />
      </section>

      <style>{`
        .dashboard-shell {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 280px 1fr;
          background: var(--color-surface);
        }

        /* --- SIDEBAR --- */
        .dashboard-sidebar {
          background: var(--color-surface-elevated);
          border-right: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          position: sticky;
          top: 0;
          height: 100vh;
        }

        .sidebar-header {
          padding: var(--space-6);
          display: flex;
          align-items: center;
          gap: var(--space-3);
          border-bottom: 1px solid var(--color-border-subtle);
        }

        .sidebar-title {
          font-family: var(--font-display);
          font-size: var(--text-base);
          font-weight: 600;
          color: var(--color-text-primary);
          margin: 0;
        }

        .sidebar-subtitle {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
          margin: 0;
          text-transform: uppercase;
          letter-spacing: var(--tracking-wider);
        }

        .sidebar-nav {
          padding: var(--space-6) var(--space-4);
          flex: 1;
        }

        .sidebar-nav ul {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .nav-action {
          width: 100%;
          text-align: left;
          padding: var(--space-2) var(--space-4);
          border-radius: var(--radius-md);
          background: transparent;
          border: none;
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--color-text-secondary);
          cursor: pointer;
          transition: all var(--duration-fast) var(--ease-out);
        }

        .nav-action:hover {
          color: var(--color-text-primary);
          background: var(--color-surface-hover);
        }

        .nav-action.is-active {
          color: var(--color-gold-dark);
          background: var(--color-gold-glow);
        }
        
        .sidebar-footer {
          padding: var(--space-6);
          border-top: 1px solid var(--color-border-subtle);
        }
        
        .organizer-profile {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }
        
        .organizer-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--color-gold), var(--color-gold-dark));
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: var(--text-sm);
          color: var(--color-black);
        }
        
        .organizer-name {
          font-weight: 600;
          font-size: var(--text-sm);
          margin: 0;
          color: var(--color-text-primary);
        }
        
        .organizer-email {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
          margin: 0;
        }

        /* --- MAIN CONTENT --- */
        .dashboard-main {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        /* --- PREMIUM HEADER --- */
        .dashboard-header-premium {
          position: sticky;
          top: 0;
          z-index: var(--z-sticky);
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          padding: 0;
          display: flex;
          flex-direction: column;
          box-shadow: 0 8px 32px rgba(184, 148, 77, 0.2);
        }

        .header-container {
          padding: 3rem var(--space-10);
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 2rem;
        }

        .header-content {
          flex: 1;
        }

        .header-kicker {
          display: inline-block;
          font-family: var(--font-heading);
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: rgba(255, 255, 255, 0.8);
          margin-bottom: 0.5rem;
        }

        .header-title {
          margin: 0;
          font-family: var(--font-display);
          font-size: 2.5rem;
          font-weight: 700;
          color: white;
          line-height: 1.2;
        }

        .header-subtitle {
          margin: 0.75rem 0 0 0;
          font-family: var(--font-body);
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.85);
          line-height: 1.5;
        }

        .header-actions-premium {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          padding-top: 0.5rem;
        }

        .btn-go-live {
          background: rgba(255, 255, 255, 0.92);
          color: #9f7e3b;
          border: 1px solid rgba(255, 255, 255, 0.55);
          padding: 0.75rem 1.5rem;
          border-radius: 99px;
          font-weight: 700;
          font-size: 0.875rem;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          transition: transform var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out);
        }

        .btn-go-live:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(0,0,0,0.15);
        }

        .btn-go-live--ghost {
          background: rgba(255, 255, 255, 0.12);
          color: white;
          border-color: rgba(255, 255, 255, 0.22);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }

        .btn-outline {
          background: transparent;
          color: var(--color-text-primary);
          border: 1px solid var(--color-border);
        }

        .btn-outline:hover {
          border-color: var(--color-gold-dark);
          color: var(--color-gold-dark);
          background: var(--color-gold-glow);
        }

        /* --- HEADER STATS (Premium overlap) --- */
        .header-stats {
          margin: -1.5rem 2.5rem 1.5rem;
          background: rgba(255, 255, 255, 0.22);
          border-radius: var(--radius-lg);
          border: 1px solid rgba(255, 255, 255, 0.25);
          box-shadow: 0 18px 48px rgba(9, 9, 11, 0.14);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          display: flex;
          padding: 1.5rem 2rem;
          gap: 2rem;
          z-index: 10;
        }

        .quick-actions-board {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
          padding: 2rem 2.5rem;
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          transition: all 300ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .quick-actions-board:hover {
          border-color: #b8944d;
          box-shadow: 0 8px 24px rgba(184, 148, 77, 0.12);
        }

        .quick-actions-board__copy {
          max-width: 60ch;
        }

        .quick-actions-board__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          justify-content: flex-end;
        }

        .panel-title {
          font-family: var(--font-display);
          font-size: 1.75rem;
          font-weight: 700;
          color: #09090b;
          margin: 0 0 0.5rem 0;
        }

        .panel-sub {
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: #71717a;
          margin: 0;
          line-height: 1.5;
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.4rem;
        }

        .divider {
          width: 1px;
          height: 3rem;
          background: rgba(255, 255, 255, 0.2);
        }

        .stat-number {
          font-family: var(--font-display);
          font-size: 2rem;
          font-weight: 700;
          color: white;
          line-height: 1;
        }

        .stat-name {
          font-family: var(--font-body);
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.7);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        /* --- DASHBOARD CONTENT --- */
        .dashboard-content {
          padding: 3rem var(--space-10);
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
          background: #fafaf9;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .events-stack {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }

        .grid-overview {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        /* --- PREMIUM CARD SYSTEM (from event-dashboard) --- */
        .stat-card {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          background: white;
          border: 1px solid #e7e5e4;
          border-radius: 16px;
          transition: all 300ms cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          position: relative;
          overflow: hidden;
        }

        .stat-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #b8944d 0%, #9f7e3b 100%);
          opacity: 0;
          transition: opacity 300ms ease-out;
        }

        .stat-card:hover {
          border-color: #b8944d;
          box-shadow: 0 8px 24px rgba(184, 148, 77, 0.12);
          transform: translateY(-4px);
        }

        .stat-card:hover::before {
          opacity: 1;
        }

        .stat-label {
          font-family: var(--font-heading);
          font-size: 0.8rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #71717a;
          margin: 0;
        }

        .stat-value {
          font-family: var(--font-display);
          font-size: 2.5rem;
          font-weight: 700;
          color: #09090b;
          margin: 0;
          background: linear-gradient(135deg, #09090b 0%, #52525b 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .stat-sub {
          font-family: var(--font-body);
          font-size: 0.9rem;
          color: #71717a;
          margin: 0;
          line-height: 1.5;
        }

        .overview-hero {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1.5rem;
        }

        .overview-hero-actions {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.75rem;
          min-width: 200px;
        }

        .attend-event-form {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .attend-event-form .form-input {
          flex: 1;
          min-width: 240px;
        }

        .featured-event-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.3fr) minmax(300px, 0.9fr);
          gap: 1.5rem;
        }

        .featured-event-copy,
        .featured-event-aside,
        .featured-history-panel {
          border: 1px solid var(--color-border-subtle);
          border-radius: var(--radius-lg);
          background: linear-gradient(180deg, var(--color-surface) 0%, var(--color-surface-subtle) 100%);
          padding: 1.25rem;
        }

        .featured-meta-row,
        .featured-actions-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          margin-top: 1rem;
        }

        .featured-chip {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 999px;
          padding: 0.45rem 0.8rem;
          background: var(--color-gold-glow);
          color: var(--color-gold-dark);
          font-size: 0.775rem;
          font-weight: 700;
          text-transform: capitalize;
          letter-spacing: 0.04em;
        }

        .featured-metrics-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .featured-metric,
        .snapshot-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          padding: 0.9rem 1rem;
          border-radius: var(--radius-md);
          background: var(--color-surface);
          border: 1px solid var(--color-border);
        }

        .mini-panel-title {
          margin: 0 0 0.85rem 0;
          font-size: 0.875rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--color-text-secondary);
        }

        .featured-guest-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .guest-row,
        .history-item {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.85rem 0;
          border-top: 1px solid var(--color-border-subtle);
        }

        .guest-row:first-of-type,
        .history-item:first-of-type {
          border-top: 0;
          padding-top: 0;
        }

        .guest-name,
        .history-title {
          margin: 0;
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .guest-meta,
        .history-detail,
        .history-time {
          margin: 0;
          font-size: var(--text-xs);
          color: var(--color-text-muted);
        }

        .featured-history-grid {
          margin-top: 1rem;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
        }

        .snapshot-stack {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
        }

        .invitations-summary {
          padding: 1.25rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
        }

        .invitations-summary-stats {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .invitations-summary-stats div {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .invitations-summary-stats strong {
          font-family: var(--font-display);
          font-size: 1.4rem;
          color: var(--color-text-primary);
        }

        .invitations-summary-stats span {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        
        .section-title {
          font-size: var(--text-xl);
          font-weight: 600;
          color: var(--color-text-primary);
          font-family: var(--font-display);
          margin: 0 0 1rem 0;
          border-bottom: 1px solid var(--color-border-subtle);
          padding-bottom: 0.5rem;
        }
        
        .empty-state {
          color: var(--color-text-muted);
          font-size: var(--text-sm);
          padding: 2rem;
          text-align: center;
          background: var(--color-surface-subtle);
          border-radius: var(--radius-md);
          border: 1px dashed var(--color-border);
        }
        
        .event-list-item:hover {
          border-color: var(--color-gold-dark);
          box-shadow: var(--shadow-md);
        }

        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.85rem 2rem;
          font-family: var(--font-heading);
          font-size: 0.95rem;
          font-weight: 700;
          border-radius: 10px;
          transition: all 200ms ease-out;
          cursor: pointer;
          border: none;
        }

        .btn-primary {
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          color: white;
          box-shadow: 0 4px 16px rgba(184, 148, 77, 0.3);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(184, 148, 77, 0.4);
        }

        .btn-outline {
          background: transparent;
          color: #52525b;
          border: 1.5px solid #e7e5e4;
        }

        .btn-outline:hover {
          border-color: #b8944d;
          color: #b8944d;
          background: rgba(184, 148, 77, 0.05);
        }

        .card-glass {
          background: white;
          border: 1px solid #e7e5e4;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          transition: all 300ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .card-glass:hover {
          border-color: #b8944d;
          box-shadow: 0 8px 24px rgba(184, 148, 77, 0.12);
        }

        .action-link {
          color: var(--color-gold-dark);
          font-weight: 600;
          font-size: var(--text-sm);
          text-decoration: none;
          background: none;
          border: none;
          cursor: pointer;
          transition: color var(--duration-fast);
        }
        .action-link:hover {
          color: var(--color-gold);
          text-decoration: underline;
        }

        @media (max-width: 1024px) {
          .featured-event-layout,
          .featured-history-grid {
            display: grid;
            grid-template-columns: 1fr;
          }

          .overview-hero {
            flex-direction: column;
          }

          .overview-hero,
          .invitations-summary {
            flex-direction: column;
            align-items: flex-start;
          }

          .quick-actions-board {
            flex-direction: column;
            align-items: flex-start;
          }

          .overview-hero-actions,
          .invitations-summary-stats {
            align-items: flex-start;
          }
        }

        @media (max-width: 768px) {
          .dashboard-content {
            padding: 1rem 1rem 3rem;
          }

          .header-container {
            padding: 2rem 1rem;
            flex-direction: column;
          }

          .header-actions-premium {
            width: 100%;
            justify-content: flex-start;
            flex-wrap: wrap;
          }

          .header-stats {
            margin: -1rem 1rem 1rem;
            padding: 1rem 1.25rem;
            flex-direction: column;
            gap: 1rem;
          }

          .divider {
            width: 100%;
            height: 1px;
          }

          .featured-metrics-grid,
          .snapshot-stack {
            grid-template-columns: 1fr;
          }

          .attend-event-form {
            flex-direction: column;
            align-items: stretch;
          }

          .attend-event-form .form-input {
            min-width: 0;
          }
        }
      `}</style>
    </main>
  );
}
