"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

interface PinGateProps {
  slug: string;
  hostNames: string;
  eventName: string;
  startsAtISO: string;
  timezone: string;
  coverImageUrl: string;
}

function formatEventDate(startsAtISO: string, timezone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: timezone,
  }).format(new Date(startsAtISO));
}

export function PinGate({
  slug,
  hostNames,
  eventName,
  startsAtISO,
  timezone,
  coverImageUrl,
}: PinGateProps) {
  const [pin, setPin] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryAfter, setRetryAfter] = useState(0);

  const formattedDate = useMemo(
    () => formatEventDate(startsAtISO, timezone),
    [startsAtISO, timezone]
  );

  useEffect(() => {
    if (retryAfter <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setRetryAfter((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [retryAfter]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (retryAfter > 0 || isSubmitting) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/pin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slug,
          pin,
          displayName,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { error?: string; retryAfterSeconds?: number }
        | null;

      if (!response.ok) {
        setError(payload?.error ?? "Unable to verify PIN.");

        if (payload?.retryAfterSeconds) {
          setRetryAfter(payload.retryAfterSeconds);
        }

        return;
      }

      window.location.reload();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="vg-pin-shell">
      <div
        className="vg-pin-cover"
        style={{ backgroundImage: `url(${coverImageUrl})` }}
        role="img"
        aria-label={`${eventName} cover image`}
      />
      <div className="vg-pin-overlay" />

      <section className="vg-pin-card" aria-label="PIN gatekeeper">
        <p className="vg-kicker">Private Event Portal</p>
        <h1 className="vg-display">{hostNames}</h1>
        <p className="vg-pin-event-name">{eventName}</p>
        <p className="vg-pin-date">{formattedDate}</p>

        <form className="vg-pin-form" onSubmit={handleSubmit}>
          <label htmlFor="guest-name">Your name</label>
          <input
            id="guest-name"
            type="text"
            autoComplete="name"
            maxLength={40}
            placeholder="How should we display you?"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
          />

          <label htmlFor="event-pin">Event PIN</label>
          <input
            id="event-pin"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            minLength={4}
            autoComplete="one-time-code"
            placeholder="Enter 4 to 6 digits"
            value={pin}
            onChange={(event) =>
              setPin(event.target.value.replace(/[^\d]/g, "").slice(0, 6))
            }
            required
            aria-describedby="pin-helper"
          />

          <p id="pin-helper" className="vg-pin-helper">
            Enter the secure code shared by the organiser.
          </p>

          {error ? (
            <p className="vg-error" role="alert">
              {error}
            </p>
          ) : null}

          {retryAfter > 0 ? (
            <p className="vg-muted" aria-live="polite">
              Please wait {retryAfter}s before trying again.
            </p>
          ) : null}

          <button className="vg-btn vg-btn-primary" type="submit" disabled={isSubmitting || retryAfter > 0}>
            {isSubmitting ? "Verifying..." : "Join the Celebration"}
          </button>
        </form>

        <p className="vg-pin-footer">
          Got a personal invitation link? Open it directly to skip this step.
        </p>
      </section>
    </main>
  );
}
