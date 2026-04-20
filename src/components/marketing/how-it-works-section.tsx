"use client";

import { useEffect, useRef } from "react";

const STEPS = [
  {
    number: "01",
    title: "Create Your Event",
    description:
      "Set up your event in minutes. Add a cover photo, welcome message, date, and your secure PIN. Customise the event page that your guests will see.",
    visual: (
      <div className="hiw__visual-content">
        <div className="hiw__mock-form">
          <div className="hiw__mock-input">
            <span style={{ color: "var(--color-text-muted)", fontSize: "var(--text-xs)" }}>Event Name</span>
            <span>Sophie &amp; Amin Wedding</span>
          </div>
          <div className="hiw__mock-input">
            <span style={{ color: "var(--color-text-muted)", fontSize: "var(--text-xs)" }}>Date</span>
            <span>September 14, 2026</span>
          </div>
          <div className="hiw__mock-input">
            <span style={{ color: "var(--color-text-muted)", fontSize: "var(--text-xs)" }}>PIN Code</span>
            <span>• • • •</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    number: "02",
    title: "Invite Your Guests",
    description:
      "Import your guest list or add them one by one. Each guest receives a unique, encrypted Magic Link — or share the event PIN through your printed invitations.",
    visual: (
      <div className="hiw__visual-content">
        <div className="hiw__mock-guests">
          {["Nadia Rahman", "Julien Martin", "Layla Haddad"].map((name, i) => (
            <div key={name} className="hiw__mock-guest" style={{ animationDelay: `${i * 200}ms` }}>
              <div className="hiw__mock-avatar" style={{ background: i === 0 ? "var(--color-gold)" : i === 1 ? "#3B82F6" : "#22C55E" }}>
                {name[0]}
              </div>
              <div>
                <div style={{ fontSize: "var(--text-sm)", fontWeight: 500 }}>{name}</div>
                <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
                  {i === 0 ? "✓ Link sent" : i === 1 ? "✓ Opened" : "Pending"}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    number: "03",
    title: "Go Live",
    description:
      "Open the mobile app, tap 'Go Live', and start streaming. Your guests see the ceremony in real time, leave messages of love, and celebrate together — from anywhere in the world.",
    visual: (
      <div className="hiw__visual-content">
        <div className="hiw__mock-live">
          <div className="badge badge-live" style={{ gap: "var(--space-2)", alignSelf: "flex-start" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--color-success)", display: "inline-block" }} />
            LIVE NOW
          </div>
          <div className="hiw__mock-stats">
            <div className="hiw__mock-stat">
              <span style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)", fontWeight: 600, color: "var(--color-gold)" }}>54</span>
              <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>Watching</span>
            </div>
            <div className="hiw__mock-stat">
              <span style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)", fontWeight: 600, color: "var(--color-gold)" }}>23</span>
              <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>Messages</span>
            </div>
          </div>
        </div>
      </div>
    ),
  },
];

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -50px 0px" }
    );

    const children = el.querySelectorAll(".reveal");
    children.forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, []);

  return ref;
}

export function HowItWorksSection() {
  const ref = useReveal();

  return (
    <section className="hiw section" id="how-it-works" ref={ref}>
      <div className="container">
        <div className="hiw__header reveal">
          <span className="kicker">How It Works</span>
          <h2 className="display-lg" style={{ maxWidth: 600 }}>
            Three steps to togetherness
          </h2>
          <p className="body-lg" style={{ maxWidth: 520 }}>
            From setup to ceremony in under five minutes. No technical knowledge required.
          </p>
        </div>

        <div className="hiw__steps">
          {STEPS.map((step, i) => (
            <article
              key={step.number}
              className={`hiw__step reveal`}
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              <div className="hiw__step-text">
                <span className="hiw__step-number">{step.number}</span>
                <h3 className="display-sm">{step.title}</h3>
                <p className="body-md">{step.description}</p>
              </div>
              <div className="hiw__step-visual card-glass">
                {step.visual}
              </div>
            </article>
          ))}
        </div>

        {/* Demo Video */}
        <div className="hiw__demo reveal" style={{ transitionDelay: "450ms" }}>
          <div className="hiw__demo-header">
            <span className="kicker">See It In Action</span>
            <h3 className="display-sm">Experience the Magic</h3>
            <p className="body-md">Watch how easy it is to stream your special moments</p>
          </div>
          <div className="hiw__demo-video-container">
            <video
              className="hiw__demo-video"
              src="/demo.mp4"
              controls
              playsInline
              poster="/wedding_cover.mp4"
            />
          </div>
        </div>
      </div>

      <style>{`
        .hiw {
          background:
            radial-gradient(800px 400px at 20% 80%, var(--color-gold-glow) 0%, transparent 80%),
            var(--color-surface-hover);
        }

        .hiw__header {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-4);
          margin-bottom: var(--space-20);
        }

        .hiw__steps {
          display: flex;
          flex-direction: column;
          gap: var(--space-16);
        }

        .hiw__step {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-12);
          align-items: center;
        }

        .hiw__step:nth-child(even) {
          direction: rtl;
        }

        .hiw__step:nth-child(even) > * {
          direction: ltr;
        }

        .hiw__step-text {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .hiw__step-number {
          font-family: var(--font-display);
          font-size: var(--text-5xl);
          font-weight: 700;
          color: var(--color-gold);
          opacity: 0.3;
          line-height: 1;
        }

        .hiw__step-visual {
          padding: var(--space-8);
          min-height: 240px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .hiw__visual-content {
          width: 100%;
        }

        .hiw__mock-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .hiw__mock-input {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
          padding: var(--space-3) var(--space-4);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          background: var(--color-glass);
          font-size: var(--text-sm);
        }

        .hiw__mock-guests {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .hiw__mock-guest {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-3) var(--space-4);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          background: var(--color-glass);
        }

        .hiw__mock-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          color: var(--color-black);
          flex-shrink: 0;
        }

        .hiw__mock-live {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
          align-items: center;
        }

        .hiw__mock-stats {
          display: flex;
          gap: var(--space-12);
        }

        .hiw__mock-stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-1);
        }

        .hiw__demo {
          margin-top: var(--space-20);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-8);
        }

        .hiw__demo-header {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-3);
        }

        .hiw__demo-video-container {
          width: 100%;
          max-width: 900px;
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: var(--shadow-xl);
          background: var(--color-surface);
        }

        .hiw__demo-video {
          width: 100%;
          height: auto;
          display: block;
          aspect-ratio: 16 / 9;
          object-fit: cover;
        }

        @media (max-width: 768px) {
          .hiw__step {
            grid-template-columns: 1fr;
            gap: var(--space-6);
          }

          .hiw__step:nth-child(even) {
            direction: ltr;
          }

          .hiw__step-visual {
            padding: var(--space-6);
            min-height: auto;
          }

          .hiw__demo {
            margin-top: var(--space-12);
          }
        }
      `}</style>
    </section>
  );
}
