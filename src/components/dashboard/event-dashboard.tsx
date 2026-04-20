"use client";

import clsx from "clsx";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { CreateEventModal } from "@/components/dashboard/create-event-modal";
import { GoLiveModal } from "@/components/dashboard/go-live-modal";
import { StreamControlsSection, QuickActionsSection } from "@/components/dashboard/premium-sections";
import { WebRTCBroadcaster } from "@/components/dashboard/webrtc-broadcaster";
import { AnalyticsDashboard } from "@/components/dashboard/analytics-dashboard";
import { LiveChat } from "@/components/dashboard/live-chat";
import { StreamSettingsPanel } from "@/components/dashboard/stream-settings";
import type { DashboardMetrics, EventGalleryItem, EventRecord, GuestRecord } from "@/lib/types";

type DashboardTab = "events" | "guests" | "gallery" | "stream" | "analytics" | "settings";

interface DashboardShellProps {
  event: EventRecord;
  guests: GuestRecord[];
  metrics: DashboardMetrics;
  galleryItems?: EventGalleryItem[];
}

const TABS: Array<{ id: DashboardTab; label: string }> = [
  { id: "events", label: "Events" },
  { id: "guests", label: "Guests" },
  { id: "gallery", label: "Gallery" },
  { id: "stream", label: "Stream" },
  { id: "analytics", label: "Analytics" },
  { id: "settings", label: "Settings" },
];
export function DashboardShell({ event, guests, metrics, galleryItems = [] }: DashboardShellProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DashboardTab>("events");
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [isGoLiveOpen, setIsGoLiveOpen] = useState(false);
  const [isUpdatingStream, setIsUpdatingStream] = useState(false);
  const [streamKey, setStreamKey] = useState<string | null>(null);

  const statusSummary = useMemo(() => {
    return guests.reduce(
      (accumulator, guest) => {
        accumulator[guest.status] += 1;
        return accumulator;
      },
      {
        invited: 0,
        opened: 0,
        watching: 0,
        watched: 0,
      }
    );
  }, [guests]);

  async function handleToggleStreamState() {
    // If already live, end the stream
    if (event.streamState === "live") {
      setIsUpdatingStream(true);
      try {
        const response = await fetch(`/api/events/${event.slug}/mux`, {
          method: "DELETE",
        });

        if (!response.ok) {
          throw new Error("Unable to end stream.");
        }

        setStreamKey(null);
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
    setIsUpdatingStream(true);
    try {
      // Use WebRTC - just update stream state to live
      const response = await fetch(`/api/events/${event.slug}/stream`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ streamState: "live" }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      setIsGoLiveOpen(false);
      setActiveTab("stream"); // Navigate to Stream tab
      router.refresh();
    } catch (error: any) {
      alert(error?.message || "Failed to start stream");
    } finally {
      setIsUpdatingStream(false);
    }
  }

  const showLiveChat = activeTab === "stream" && event.streamState === "live";

  return (
    <main className="dashboard-shell">
      {showLiveChat ? (
        <aside className="dashboard-sidebar" aria-label="Live chat" style={{ padding: 0, overflow: 'hidden' }}>
          <LiveChat eventSlug={event.slug} />
        </aside>
      ) : (
        <aside className="dashboard-sidebar" aria-label="Organiser dashboard navigation">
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
              <p className="sidebar-subtitle">Organizer Studio</p>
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
            <div className="organizer-profile">
              <div className="organizer-avatar">{event.hostNames.charAt(0).toUpperCase()}</div>
              <div>
                <p className="organizer-name">{event.hostNames}</p>
                <p className="organizer-email">{event.eventName}</p>
              </div>
            </div>
          </div>
        </aside>
      )}

      <section className="dashboard-main">
        <header className="dashboard-header-premium">
          <div className="header-container">
            <div className="header-content">
              {activeTab === "events" && (
                <>
                  <span className="header-kicker">Active Event</span>
                  <h1 className="header-title">{event.eventName}</h1>
                  <p className="header-subtitle">Manage your event, engage your audience, track your metrics</p>
                </>
              )}
              {activeTab === "guests" && (
                <>
                  <span className="header-kicker">Guest List</span>
                  <h1 className="header-title">Guest Management</h1>
                  <p className="header-subtitle">Manage your guest list and send reminders.</p>
                </>
              )}
              {activeTab === "analytics" && (
                <>
                  <span className="header-kicker">Event Data</span>
                  <h1 className="header-title">Analytics</h1>
                  <p className="header-subtitle">Deep dive into your viewership and engagement metrics.</p>
                </>
              )}
              {activeTab === "stream" && (
                <>
                  <span className="header-kicker">Live Control</span>
                  <h1 className="header-title">Stream Controls</h1>
                  <p className="header-subtitle">Monitor and control your live stream in real-time.</p>
                </>
              )}
              {activeTab === "settings" && (
                <>
                  <span className="header-kicker">Configuration</span>
                  <h1 className="header-title">Event Settings</h1>
                  <p className="header-subtitle">Tweak event details, interactions, and recording options.</p>
                </>
              )}
            </div>
            <div className="header-actions-premium">
              <div className="live-indicator">
                <span className={clsx("live-badge", event.streamState === "live" ? "is-live" : "is-upcoming")}>
                  <span className="live-dot" /> 
                  {event.streamState === "live" ? "🔴 Live Now" : "⏱️ Upcoming"}
                </span>
              </div>
              <button className="btn-go-live" onClick={handleToggleStreamState} disabled={isUpdatingStream}>
                {event.streamState === "live" ? "⏹ End Stream" : isUpdatingStream ? "Updating..." : "▶ Go Live Now"}
              </button>
            </div>
          </div>
          
          {activeTab === "events" && (
            <div className="header-stats">
              <div className="stat-item">
                <span className="stat-number">{metrics.watchingCount}</span>
                <span className="stat-name">Watching</span>
              </div>
              <div className="divider"></div>
              <div className="stat-item">
                <span className="stat-number">{metrics.openedCount}</span>
                <span className="stat-name">Opened</span>
              </div>
              <div className="divider"></div>
              <div className="stat-item">
                <span className="stat-number">{metrics.invitedCount}</span>
                <span className="stat-name">Invited</span>
              </div>
            </div>
          )}

          {activeTab === "guests" && (
            <div className="status-summary header-stats-grid" style={{ margin: "2rem 2rem 2rem" }}>
              <div className="summary-item">
                <span className="summary-value">{statusSummary.invited}</span>
                <span className="summary-label">Invited</span>
              </div>
              <div className="summary-item">
                <span className="summary-value">{statusSummary.opened}</span>
                <span className="summary-label">Opened Link</span>
              </div>
              <div className="summary-item">
                <span className="summary-value">{statusSummary.watching}</span>
                <span className="summary-label">Watching Now</span>
              </div>
              <div className="summary-item">
                <span className="summary-value">{statusSummary.watched}</span>
                <span className="summary-label">Finished</span>
              </div>
            </div>
          )}

          {activeTab === "gallery" && (
            <div className="status-summary header-stats-grid" style={{ margin: "2rem 2rem 2rem" }}>
              <div className="summary-item">
                <span className="summary-value">{galleryItems.length}</span>
                <span className="summary-label">Screenshots</span>
              </div>
              <div className="summary-item">
                <span className="summary-value">{metrics.watchedCount}</span>
                <span className="summary-label">Finished guests</span>
              </div>
              <div className="summary-item">
                <span className="summary-value">{metrics.messageCount}</span>
                <span className="summary-label">Guest messages</span>
              </div>
            </div>
          )}
        </header>

        <div className="dashboard-content">
          {activeTab === "events" ? (
            <div className="events-stack">
              <div className="grid-overview">
                <article className="stat-card card-glass">
                  <p className="stat-label">Event URL</p>
                  <h3 className="stat-value" style={{ fontSize: "var(--text-lg)" }}>{`/watch/${event.slug}`}</h3>
                  <p className="stat-sub">{event.startsAtISO}</p>
                </article>
                <article className="stat-card card-glass">
                  <p className="stat-label">Invited Guests</p>
                  <h3 className="stat-value">{metrics.invitedCount}</h3>
                  <p className="stat-sub">{metrics.openedCount} have opened their link</p>
                </article>
                <article className="stat-card card-glass">
                  <p className="stat-label">Watching Now</p>
                  <h3 className="stat-value">{metrics.watchingCount}</h3>
                  <p className="stat-sub">Peak viewership: {metrics.peakConcurrent}</p>
                </article>
                <article className="stat-card card-glass" style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', border: '1px solid #f59e0b' }}>
                  <p className="stat-label" style={{ color: '#92400e' }}>Event PIN</p>
                  <h3 className="stat-value" style={{ fontSize: '2rem', letterSpacing: '0.15em', color: '#92400e' }}>
                    {event.pinHash ? '****' : 'No PIN'}
                  </h3>
                  <p className="stat-sub" style={{ color: '#a16207' }}>Share with guests for access</p>
                </article>
                <article className="stat-panel card-glass">
                  <p className="stat-label">Welcome Message</p>
                  <p className="panel-text">{event.welcomeMessage}</p>
                </article>
              </div>

              <section className="create-event-quick" aria-label="Create new event">
                <header className="panel-header">
                  <div>
                    <h3 className="panel-title">Create New Event</h3>
                    <p className="panel-sub">
                      Start streaming a new event. Configure name, schedule, and invite guests.
                    </p>
                  </div>
                </header>
                <button
                  className="btn btn-primary"
                  onClick={() => setIsCreateEventOpen(true)}
                  style={{ alignSelf: "flex-start", marginTop: "1rem" }}
                >
                  ✨ Create Event
                </button>
              </section>

              <StreamControlsSection />
              <QuickActionsSection />
            </div>
          ) : null}

          {activeTab === "guests" ? (
            <div className="guests-view">
              <header className="panel-header" style={{ marginBottom: "1.5rem" }}>
                <div style={{ flex: 1 }}></div>
                <button className="btn" type="button">
                  Import CSV
                </button>
              </header>

              <div className="table-container card-glass">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Guest Name</th>
                      <th>Email or Phone</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guests.map((guest) => (
                      <tr key={guest.id}>
                        <td>
                          <div className="table-guest">
                            <div className="table-avatar">{guest.name[0]}</div>
                            <span className="table-name">{guest.name}</span>
                          </div>
                        </td>
                        <td className="table-muted">{guest.email}</td>
                        <td>
                          <span className={clsx("badge", `badge-${guest.status}`)}>{guest.status}</span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button type="button" className="action-link">
                              Copy Link
                            </button>
                            <button type="button" className="action-link action-link--danger">
                              Revoke
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
          
          {activeTab === "analytics" && (
            <AnalyticsDashboard />
          )}

          {activeTab === "gallery" && (
            <div className="guests-view">
              <div className="table-container card-glass" style={{ padding: "1.5rem" }}>
                <div className="panel-header" style={{ marginBottom: "1rem" }}>
                  <div>
                    <h3 className="panel-title">Screenshot Gallery</h3>
                    <p className="panel-sub">Attendee moments captured from the watch page.</p>
                  </div>
                </div>

                {galleryItems.length === 0 ? (
                  <p className="empty-state">No gallery submissions yet.</p>
                ) : (
                  <div className="grid-overview" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
                    {galleryItems.map((item) => (
                      <article key={item.id} className="stat-card card-glass" style={{ padding: 0, overflow: "hidden" }}>
                        <img src={item.imageDataUrl} alt={item.title} style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover" }} />
                        <div style={{ padding: "1rem" }}>
                          <h4 className="event-name" style={{ fontSize: "var(--text-base)", marginBottom: "0.25rem" }}>{item.title}</h4>
                          <p className="event-date" style={{ color: "var(--color-text-muted)", fontSize: "var(--text-sm)" }}>{item.submittedBy}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "stream" && (
            <div className="stream-view" style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                {event.streamState === "live" ? (
                  <WebRTCBroadcaster 
                    eventSlug={event.slug} 
                    onStreamStart={() => console.log("Stream started")}
                    onStreamEnd={() => console.log("Stream ended")}
                  />
                ) : (
                  <div style={{ 
                    background: 'linear-gradient(135deg, #f5f5f4 0%, #fafaf9 100%)',
                    border: '1px solid #e7e5e4',
                    borderRadius: '16px',
                    padding: '3rem',
                    textAlign: 'center',
                    marginBottom: '2rem'
                  }}>
                    <div style={{ 
                      width: '64px', 
                      height: '64px', 
                      background: 'linear-gradient(135deg, #d4b97a 0%, #b8944d 100%)',
                      borderRadius: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 1.5rem'
                    }}>
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                        <line x1="8" y1="21" x2="16" y2="21" />
                        <line x1="12" y1="17" x2="12" y2="21" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </div>
                    <h3 style={{ 
                      fontFamily: 'var(--font-display)', 
                      fontSize: '1.5rem', 
                      fontWeight: 700, 
                      color: '#18181b',
                      marginBottom: '0.75rem'
                    }}>
                      Ready to Stream
                    </h3>
                    <p style={{ 
                      fontSize: '1rem', 
                      color: '#71717a',
                      maxWidth: '400px',
                      margin: '0 auto 1.5rem',
                      lineHeight: 1.6
                    }}>
                      Click "Go Live" to start broadcasting your event.
                    </p>
                    <button
                      type="button"
                      className="btn-go-live"
                      onClick={handleToggleStreamState}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <circle cx="12" cy="12" r="3" fill="currentColor" />
                      </svg>
                      Go Live
                    </button>
                  </div>
                )}
                <StreamControlsSection />
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <StreamSettingsPanel />
          )}
        </div>

        <GoLiveModal
          isOpen={isGoLiveOpen}
          onClose={() => setIsGoLiveOpen(false)}
          onConfirm={handleConfirmGoLive}
          eventName={event.eventName}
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

        .live-indicator {
          display: flex;
          align-items: center;
        }

        .live-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.65rem 1.25rem;
          border-radius: 50px;
          font-family: var(--font-heading);
          font-size: 0.9rem;
          font-weight: 600;
          background: rgba(255, 255, 255, 0.15);
          color: white;
          border: 1.5px solid rgba(255, 255, 255, 0.3);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        .live-badge.is-live {
          background: rgba(22, 163, 74, 0.3);
          border-color: rgba(22, 163, 74, 0.5);
        }

        .live-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: white;
          animation: pulse 2s ease-in-out infinite;
        }

        .btn-go-live {
          padding: 0.75rem 2rem;
          border-radius: 50px;
          border: none;
          background: white;
          color: #b8944d;
          font-family: var(--font-heading);
          font-size: 0.95rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 200ms ease-out;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
        }

        .btn-go-live:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
          background: #fafaf9;
        }

        .header-stats {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 3rem;
          padding: 0 var(--space-10) 1.5rem var(--space-10);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.4rem;
        }

        .stat-number {
          font-family: var(--font-display);
          font-size: 2rem;
          font-weight: 700;
          color: white;
        }

        .stat-name {
          font-family: var(--font-body);
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.7);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .divider {
          width: 1px;
          height: 3rem;
          background: rgba(255, 255, 255, 0.2);
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.4;
          }
        }

        .dashboard-content {
          padding: 3rem var(--space-10);
          max-width: 1400px;
          margin: 0 auto;
          width: 100%;
          background: #fafaf9;
        }

        /* --- PREMIUM CARD SYSTEM --- */
        .events-stack {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }

        .grid-overview {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
          margin-bottom: 1rem;
        }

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

        .stat-panel {
          grid-column: 1 / -1;
          padding: 2.5rem;
          margin-top: 0.5rem;
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
        }

        /* --- SECTION HEADERS & PANELS --- */
        .create-event-quick {
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          padding: 3rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .create-event-quick:hover {
          border-color: #b8944d;
          box-shadow: 0 8px 24px rgba(184, 148, 77, 0.12);
          transition: all 300ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .panel-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 2rem;
          margin-bottom: 0;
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

        .panel-text {
          font-family: var(--font-body);
          font-size: 1.1rem;
          color: #52525b;
          margin: 0;
          line-height: 1.6;
          font-style: italic;
        }

        /* --- PREMIUM BUTTON STYLES --- */
        .btn {
          font-family: var(--font-heading);
          font-weight: 700;
          border-radius: 10px;
          transition: all 200ms ease-out;
          cursor: pointer;
          border: none;
        }

        .btn-primary {
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          color: white;
          padding: 0.85rem 2rem;
          font-size: 0.95rem;
          box-shadow: 0 4px 16px rgba(184, 148, 77, 0.3);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(184, 148, 77, 0.4);
        }

        .btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        /* --- GUESTS VIEW --- */
        .guests-view {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        /* --- STREAM VIEW --- */
        .stream-view {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .status-summary {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
          background: transparent;
          border: none;
          padding: 0;
        }

        .header-stats-grid {
          gap: 1rem;
        }

        .header-stats-grid .summary-item {
          background: rgba(255, 255, 255, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: none;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          padding: 1.5rem;
        }
        
        .header-stats-grid .summary-item:hover {
          background: rgba(255, 255, 255, 0.25);
          border-color: rgba(255, 255, 255, 0.4);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }

        .header-stats-grid .summary-value {
          background: none;
          -webkit-text-fill-color: white;
          color: white;
          font-size: 2rem;
        }
        
        .header-stats-grid .summary-label {
          color: rgba(255, 255, 255, 0.85);
          font-size: 0.85rem;
        }

        .summary-item {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          transition: all 300ms ease-out;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .summary-item:hover {
          border-color: #b8944d;
          box-shadow: 0 8px 24px rgba(184, 148, 77, 0.12);
          transform: translateY(-4px);
        }

        .summary-value {
          font-family: var(--font-display);
          font-size: 2.25rem;
          font-weight: 700;
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .summary-label {
          font-family: var(--font-heading);
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #71717a;
          font-weight: 600;
        }

        /* --- TABLE --- */
        .table-container {
          overflow: hidden;
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .data-table th {
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
          padding: 1.25rem 1.5rem;
          font-family: var(--font-heading);
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #71717a;
          border-bottom: 1.5px solid #e7e5e4;
        }

        .data-table td {
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid #f5f5f4;
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: #52525b;
        }

        .data-table tr:last-child td {
          border-bottom: none;
        }

        .table-guest {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .table-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.9rem;
          font-weight: 700;
          flex-shrink: 0;
        }

        .table-name {
          font-weight: 600;
          color: #09090b;
        }

        .table-muted {
          color: #a1a1a1;
        }

        .table-actions {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .action-link {
          background: none;
          border: none;
          padding: 0;
          font-family: var(--font-heading);
          font-size: 0.85rem;
          font-weight: 600;
          color: #b8944d;
          cursor: pointer;
          transition: all 200ms ease-out;
          text-decoration: none;
        }

        .action-link:hover {
          color: #9f7e3b;
          transform: translateX(2px);
        }

        .action-link--danger {
          color: #dc2626;
        }

        .action-link--danger:hover {
          color: #b91c1c;
        }

        /* --- BADGES --- */
        .badge {
          display: inline-flex;
          align-items: center;
          padding: 0.35rem 0.75rem;
          border-radius: 20px;
          font-family: var(--font-heading);
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .badge-invited { 
          background: #f5f5f4; 
          color: #71717a;
        }

        .badge-opened { 
          background: rgba(37, 99, 235, 0.12); 
          color: #2563eb;
        }

        .badge-watching { 
          background: rgba(22, 163, 74, 0.12); 
          color: #16a34a;
        }

        .badge-watched { 
          background: rgba(184, 148, 77, 0.12); 
          color: #b8944d;
        }
        
        .placeholder-view {
          padding: 4rem;
          text-align: center;
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .placeholder-view .panel-title {
          margin-bottom: 1rem;
        }

        /* --- RESPONSIVE --- */
        @media (max-width: 1024px) {
          .dashboard-shell {
            grid-template-columns: 240px 1fr;
          }
          .grid-overview {
            grid-template-columns: repeat(2, 1fr);
          }
          .header-stats {
            gap: 2rem;
          }
        }

        @media (max-width: 768px) {
          .dashboard-shell {
            grid-template-columns: 1fr;
          }
          .dashboard-sidebar {
            display: none;
          }

          .header-container {
            padding: 2rem var(--space-6);
            flex-direction: column;
            gap: 1.5rem;
          }

          .header-title {
            font-size: 1.75rem;
          }

          .header-actions-premium {
            width: 100%;
            flex-direction: column-reverse;
          }

          .btn-go-live {
            width: 100%;
          }

          .header-stats {
            padding: 1rem var(--space-6);
            gap: 1.5rem;
          }

          .dashboard-content {
            padding: 2rem var(--space-6);
          }

          .grid-overview {
            grid-template-columns: 1fr;
          }

          .status-summary {
            grid-template-columns: repeat(2, 1fr);
          }

          .divider {
            height: 2rem;
          }
        }
      `}</style>

      <CreateEventModal isOpen={isCreateEventOpen} onClose={() => setIsCreateEventOpen(false)} />
    </main>
  );
}
