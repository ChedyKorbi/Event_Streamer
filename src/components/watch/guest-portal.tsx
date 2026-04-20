"use client";

import MuxPlayer from "@mux/mux-player-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { GiftModal } from "@/components/watch/gift-modal";
import { WebRTCViewer } from "@/components/watch/webrtc-viewer";
import type { EventRecord, GuestMessage } from "@/lib/types";

interface GuestPortalProps {
  event: EventRecord;
  initialMessages: GuestMessage[];
  viewerName: string;
  accessMode: "pin" | "magic";
  requiresSessionSync: boolean;
  magicToken?: string;
}

function formatRemaining(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const days = Math.floor(totalSeconds / (24 * 60 * 60));
  const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [days, hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(" : ");
}

function Countdown({ targetISO }: { targetISO: string }) {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, new Date(targetISO).getTime() - Date.now())
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining(Math.max(0, new Date(targetISO).getTime() - Date.now()));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [targetISO]);

  return <span aria-live="polite">{formatRemaining(remaining)}</span>;
}

const SESSION_STORAGE_TOKEN_KEY = "vg_magic_token";

export function GuestPortal({
  event,
  initialMessages,
  viewerName,
  accessMode,
  requiresSessionSync,
  magicToken: initialMagicToken,
}: GuestPortalProps) {
  // Store magicToken in sessionStorage so it persists across reloads
  const magicTokenRef = useRef<string | null>(initialMagicToken);
  if (initialMagicToken) {
    sessionStorage.setItem(SESSION_STORAGE_TOKEN_KEY, initialMagicToken);
    magicTokenRef.current = initialMagicToken;
  } else if (!magicTokenRef.current) {
    magicTokenRef.current = sessionStorage.getItem(SESSION_STORAGE_TOKEN_KEY);
  }
  
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [messages, setMessages] = useState<GuestMessage[]>(initialMessages);
  const [draftName, setDraftName] = useState(viewerName);
  const [draftMessage, setDraftMessage] = useState("");
  const [screenshotTitle, setScreenshotTitle] = useState("");
  const [isScreenshotSaving, setIsScreenshotSaving] = useState(false);
  const [showBurst, setShowBurst] = useState(false);

  useEffect(() => {
    if (!requiresSessionSync || !magicTokenRef.current) {
      return;
    }

    void fetch("/api/auth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        slug: event.slug,
        token: magicTokenRef.current,
      }),
    }).finally(() => {
      const url = new URL(window.location.href);
      url.searchParams.delete("token");
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    });
  }, [event.slug, requiresSessionSync]);

  useEffect(() => {
    if (!showBurst) {
      return;
    }

    const timer = window.setTimeout(() => setShowBurst(false), 1200);
    return () => window.clearTimeout(timer);
  }, [showBurst]);

  const chronologicalMessages = useMemo(
    () =>
      [...messages].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      ),
    [messages]
  );

  const isArchive = event.streamState === "ended";

  async function captureScreenImage(): Promise<string> {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      throw new Error("Screen capture is not supported in this browser.");
    }

    const mediaStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
    const video = document.createElement("video");
    video.srcObject = mediaStream;
    video.playsInline = true;
    video.muted = true;
    video.autoplay = true;

    await video.play();

    await new Promise<void>((resolve) => {
      if (video.readyState >= 2) {
        resolve();
        return;
      }

      video.onloadedmetadata = () => resolve();
    });

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      mediaStream.getTracks().forEach((track) => track.stop());
      throw new Error("Unable to capture screenshot.");
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    mediaStream.getTracks().forEach((track) => track.stop());

    return canvas.toDataURL("image/png");
  }

  async function handleScreenshotSubmit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();

    const title = screenshotTitle.trim();

    if (!title || isArchive) {
      return;
    }

    setIsScreenshotSaving(true);

    try {
      const imageDataUrl = await captureScreenImage();

      const response = await fetch(`/api/events/${event.slug}/gallery`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          title,
          imageDataUrl,
          magicToken: magicTokenRef.current,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error ?? "Unable to save screenshot.");
      }

      setScreenshotTitle("");
      setIsGalleryModalOpen(false);
      setShowBurst(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save screenshot.";
      window.alert(message);
    } finally {
      setIsScreenshotSaving(false);
    }
  }

  async function handleSendMessage(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();

    const cleanMessage = draftMessage.trim();

    if (!cleanMessage || isArchive) {
      return;
    }

    const sender = draftName.trim() || "Guest";

    // Optimistically add to UI
    const tempId = `local_${Date.now()}`;
    setMessages((current) => [
      ...current,
      {
        id: tempId,
        name: sender,
        text: cleanMessage,
        createdAt: new Date().toISOString(),
      },
    ]);

    setDraftMessage("");
    setShowBurst(true);

    // Send to server
    console.log("[GuestPortal] Sending message with magicToken:", magicTokenRef.current ? "present" : "missing");
    try {
      const response = await fetch(`/api/events/${event.slug}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: sender, text: cleanMessage, magicToken: magicTokenRef.current }),
      });
      console.log("[GuestPortal] Response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Failed to send" }));
        console.error("Failed to send message:", errorData.error);
        // Remove optimistic message on failure
        setMessages((current) => current.filter((m) => m.id !== tempId));
        return;
      }

      // Replace temp message with server response
      const savedMessage = await response.json();
      setMessages((current) =>
        current.map((m) => (m.id === tempId ? savedMessage : m))
      );
    } catch (err) {
      console.error("Error sending message:", err);
      // Remove optimistic message on error
      setMessages((current) => current.filter((m) => m.id !== tempId));
    }
  }

  return (
    <main className="portal-layout">
      {/* --- LEFT: PLAYER SECTION --- */}
      <section className="portal-player-section">
        <header className="portal-header animate-fade-up">
          <p className="portal-kicker">{event.eventType.toUpperCase()}</p>
          <h1 className="portal-title">{event.hostNames}</h1>
          <p className="portal-subtitle">{event.eventName}</p>
        </header>

        <div className="portal-screen-wrapper animate-fade-up delay-1">
          {event.streamState === "pre" ? (
            <article className="portal-screen portal-screen--pre">
              <div 
                className="portal-screen-bg" 
                style={{ backgroundImage: `url(${event.coverImageUrl})` }} 
              />
              <div className="portal-screen-overlay" />
              <div className="portal-screen-content">
                <div className="badge badge-gold">Stream starting soon</div>
                <div className="portal-countdown">
                  <Countdown targetISO={event.startsAtISO} />
                </div>
                <p className="portal-welcome">{event.welcomeMessage}</p>
              </div>
            </article>
          ) : null}

          {event.streamState === "live" ? (
            <article className="portal-screen portal-screen--live">
              <div className="badge badge-live portal-live-badge">
                <span className="live-dot" /> LIVE NOW
              </div>
              <WebRTCViewer eventSlug={event.slug} />
            </article>
          ) : null}

          {event.streamState === "ended" ? (
            <article className="portal-screen portal-screen--replay">
              <div className="badge portal-replay-badge">Replay</div>
              {event.replayPlaybackId ? (
                <MuxPlayer
                  playbackId={event.replayPlaybackId}
                  accentColor="var(--color-gold)"
                  metadata={{ video_title: `${event.eventName} replay` }}
                  style={{ width: '100%', height: '100%', borderRadius: 'var(--radius-xl)' }}
                />
              ) : (
                <div className="portal-placeholder">
                  Replay appears here once your recording is processed.
                </div>
              )}
            </article>
          ) : null}
        </div>
      </section>

      {/* --- RIGHT: SIDEBAR --- */}
      <aside className="portal-sidebar animate-fade-up delay-2" aria-label="Digital guestbook">
        <div className="sidebar-header">
          <div>
            <p className="portal-kicker">Digital Guestbook</p>
            <h2 className="sidebar-title">Messages of love</h2>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "flex-end" }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setIsGalleryModalOpen(true)}
              style={{ border: "1px solid var(--color-border)", background: "transparent", color: "var(--color-text-primary)" }}
            >
              Add to Gallery
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setIsGiftModalOpen(true)}
            >
              Send a Gift
            </button>
          </div>
        </div>

        <div className="message-feed">
          {chronologicalMessages.length === 0 ? (
            <div className="message-empty">
              <p>No messages yet. Be the first to leave one.</p>
            </div>
          ) : null}

          {chronologicalMessages.map((message) => (
            <article key={message.id} className="message-card">
              <div className="message-avatar">{message.name.charAt(0).toUpperCase()}</div>
              <div className="message-content">
                <header>
                  <h3 className="message-author">{message.name}</h3>
                  <time className="message-time" dateTime={message.createdAt}>
                    {new Intl.DateTimeFormat("en", {
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(message.createdAt))}
                  </time>
                </header>
                <p className="message-text">{message.text}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="sidebar-footer">
          <form className="message-form" onSubmit={handleSendMessage}>
            <div className="form-group row">
              <input
                id="guestbook-name"
                className="input-muted"
                value={draftName}
                onChange={(event) => setDraftName(event.target.value.slice(0, 40))}
                disabled={accessMode === "magic" || isArchive}
                placeholder="Name"
                aria-label="Display name"
              />
            </div>
            <div className="form-group row">
              <textarea
                id="guestbook-message"
                className="input-muted"
                value={draftMessage}
                onChange={(event) => setDraftMessage(event.target.value.slice(0, 280))}
                maxLength={280}
                placeholder={isArchive ? "Archive is read-only." : "Share your wishes..."}
                disabled={isArchive}
                rows={2}
                aria-label="Your message"
              />
            </div>
            <div className="form-meta">
              <span className="char-count">{draftMessage.length}/280</span>
              <button 
                className="btn btn-sm" 
                type="submit" 
                style={{ background: 'var(--color-gold)', color: 'var(--color-black)' }}
                disabled={isArchive || draftMessage.trim().length === 0}
              >
                Send
              </button>
            </div>
          </form>
        </div>

        {showBurst ? (
          <div className="confetti-container" aria-hidden="true">
            {Array.from({ length: 12 }).map((_, index) => (
              <span key={index} className="confetti-piece" style={{ animationDelay: `${index * 40}ms` }} />
            ))}
          </div>
        ) : null}
      </aside>

      {isGalleryModalOpen ? (
        <div className="vg-modal-backdrop" role="presentation" onClick={() => setIsGalleryModalOpen(false)}>
          <section
            className="vg-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-modal-heading"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="vg-modal-header">
              <h2 id="gallery-modal-heading" className="vg-display-sm">
                Capture a memory
              </h2>
              <button type="button" className="vg-modal-close" onClick={() => setIsGalleryModalOpen(false)}>
                Close
              </button>
            </header>

            <form className="message-form" onSubmit={handleScreenshotSubmit}>
              <label htmlFor="screenshot-title">Screenshot name</label>
              <input
                id="screenshot-title"
                className="input-muted"
                value={screenshotTitle}
                onChange={(event) => setScreenshotTitle(event.target.value.slice(0, 60))}
                placeholder="Family moment, toast, first dance..."
                maxLength={60}
              />

              <p className="portal-subtitle" style={{ fontSize: "var(--text-sm)" }}>
                We’ll ask for your screen once you submit. Save a clean frame from the live event.
              </p>

              <div className="form-meta">
                <span className="char-count">{screenshotTitle.length}/60</span>
                <button className="btn btn-sm" type="submit" disabled={isScreenshotSaving || screenshotTitle.trim().length === 0} style={{ background: 'var(--color-gold)', color: 'var(--color-black)' }}>
                  {isScreenshotSaving ? "Saving..." : "Capture & Save"}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      <GiftModal isOpen={isGiftModalOpen} links={event.giftRegistry} onClose={() => setIsGiftModalOpen(false)} />

      <style>{`
        .portal-layout {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 400px;
          background: var(--color-surface);
        }

        .portal-player-section {
          padding: var(--space-8);
          max-height: 100vh;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }

        .portal-header {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .portal-kicker {
          font-size: var(--text-xs);
          letter-spacing: var(--tracking-wider);
          color: var(--color-gold);
          font-weight: 700;
        }

        .portal-title {
          font-family: var(--font-display);
          font-size: var(--text-5xl);
          color: var(--color-text-primary);
          line-height: var(--leading-tight);
        }

        .portal-subtitle {
          color: var(--color-text-secondary);
          font-size: var(--text-lg);
        }

        .portal-screen-wrapper {
          flex: 1;
          background: var(--color-black);
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-xl);
          border: 1px solid rgba(0, 0, 0, 0.1);
          overflow: hidden;
          position: relative;
          min-height: 400px;
        }

        .portal-screen {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
        }

        .portal-screen-bg {
          position: absolute;
          inset: -10px;
          background-size: cover;
          background-position: center;
          filter: blur(10px) brightness(0.6);
        }

        .portal-screen-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(0deg, rgba(9, 9, 11, 0.8), rgba(9, 9, 11, 0.3));
        }

        .portal-screen-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-4);
          text-align: center;
        }

        .portal-countdown {
          font-family: var(--font-display);
          font-size: clamp(var(--text-4xl), 6vw, var(--text-6xl));
          font-variant-numeric: tabular-nums;
          color: #fff; /* Always white on dark video */
          text-shadow: 0 4px 20px rgba(0,0,0,0.5);
        }

        .portal-welcome {
          color: rgba(255, 255, 255, 0.8);
          max-width: 400px;
        }

        .portal-live-badge {
          position: absolute;
          top: var(--space-6);
          left: var(--space-6);
          z-index: 10;
        }

        .portal-replay-badge {
          position: absolute;
          top: var(--space-6);
          left: var(--space-6);
          z-index: 10;
          background: rgba(255,255,255,0.1);
          backdrop-filter: blur(8px);
          color: white;
        }

        .portal-placeholder {
          color: var(--color-text-muted);
        }

        /* Sidebar Guestbook */
        .portal-sidebar {
          background: var(--color-surface-elevated);
          border-left: 1px solid var(--color-border-strong);
          display: grid;
          grid-template-rows: auto 1fr auto;
          max-height: 100vh;
        }

        .sidebar-header {
          padding: var(--space-6);
          border-bottom: 1px solid var(--color-border-strong);
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          background: var(--color-glass);
          backdrop-filter: blur(12px);
        }

        .sidebar-title {
          font-family: var(--font-display);
          font-size: var(--text-2xl);
          margin-top: var(--space-1);
        }

        .message-feed {
          padding: var(--space-6);
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .message-empty {
          text-align: center;
          color: var(--color-text-muted);
          padding: var(--space-10) 0;
          font-size: var(--text-sm);
        }

        .message-card {
          display: flex;
          gap: var(--space-3);
          animation: fade-up 300ms var(--ease-out);
        }

        .message-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--color-surface);
          border: 1px solid var(--color-border-strong);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--color-gold);
          flex-shrink: 0;
        }

        .message-content {
          background: var(--color-surface);
          border: 1px solid var(--color-border-subtle);
          padding: var(--space-3);
          border-radius: var(--radius-lg);
          border-top-left-radius: 4px;
          flex: 1;
        }

        .message-content header {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: var(--space-1);
        }

        .message-author {
          font-size: var(--text-sm);
          font-weight: 600;
        }

        .message-time {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
        }

        .message-text {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          line-height: var(--leading-relaxed);
        }

        .sidebar-footer {
          padding: var(--space-4) var(--space-6);
          border-top: 1px solid var(--color-border-strong);
          background: var(--color-surface-elevated);
        }

        .message-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .input-muted {
          width: 100%;
          background: var(--color-surface);
          border: 1px solid transparent;
          border-radius: var(--radius-md);
          padding: var(--space-3);
          color: var(--color-text-primary);
          font-family: inherit;
          font-size: var(--text-sm);
          transition: border-color var(--duration-fast);
        }

        .input-muted:focus {
          outline: none;
          border-color: var(--color-gold);
        }

        .input-muted:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        textarea.input-muted {
          resize: none;
        }

        .form-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: var(--space-2);
        }

        .char-count {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
        }

        .confetti-container {
          position: absolute;
          bottom: 120px;
          right: var(--space-6);
          pointer-events: none;
        }

        .confetti-piece {
          position: absolute;
          width: 6px;
          height: 6px;
          background: var(--color-gold);
          border-radius: 50%;
          animation: burst 1s ease-out forwards;
        }

        @keyframes burst {
          0% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(-100px) scale(0); opacity: 0; }
        }

        @media (max-width: 1024px) {
          .portal-layout {
            grid-template-columns: 1fr;
            grid-template-rows: auto 500px;
          }

          .portal-player-section {
            padding: var(--space-4);
          }
          
          .portal-sidebar {
            border-left: none;
            border-top: 1px solid var(--color-border-strong);
          }
        }
      `}</style>
    </main>
  );
}
