"use client";

import { useEffect, useRef } from "react";

const FEATURES = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="23 7 16 12 23 17 23 7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
      </svg>
    ),
    title: "Cinematic Player",
    description:
      "Full-screen, adaptive bitrate streaming powered by Mux. 4K quality that auto-adjusts to every guest's connection.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
      </svg>
    ),
    title: "Digital Guestbook",
    description:
      "Real-time messages of love that appear live to every viewer. A living guestbook that captures the warmth of being together.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
      </svg>
    ),
    title: "Magic Links",
    description:
      "One unique, encrypted link per guest. No accounts, no passwords, no app downloads — just one tap to the ceremony.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0110 0v4" />
      </svg>
    ),
    title: "PIN Security",
    description:
      "4–6 digit PIN protection with rate limiting. Your ceremony stays private and invitation-only, always.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
      </svg>
    ),
    title: "Gift Registry",
    description:
      "Guests can celebrate with a gift through integrated registry links — Amazon, Zola, or your custom honeymoon fund.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="5 3 19 12 5 21 5 3" />
      </svg>
    ),
    title: "Instant Replay",
    description:
      "Every stream is automatically recorded and available for replay using the same link. Relive the moment anytime.",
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
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    const children = el.querySelectorAll(".reveal");
    children.forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, []);

  return ref;
}

export function FeaturesSection() {
  const ref = useReveal();

  return (
    <section className="features section" id="features" ref={ref}>
      <div className="container">
        <div className="features__header reveal">
          <span className="kicker">Features</span>
          <h2 className="display-lg" style={{ maxWidth: 700 }}>
            Everything you need, nothing you&nbsp;don&rsquo;t
          </h2>
          <p className="body-lg" style={{ maxWidth: 560 }}>
            Built with cinematic restraint. Every feature serves the moment, not the
            interface.
          </p>
        </div>

        <div className="features__grid">
          {FEATURES.map((feature, i) => (
            <article
              key={feature.title}
              className="features__card card-glass reveal"
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className="features__icon">{feature.icon}</div>
              <h3 className="heading-md">{feature.title}</h3>
              <p className="body-sm">{feature.description}</p>
            </article>
          ))}
        </div>
      </div>

      <style>{`
        .features {
          background:
            radial-gradient(1000px 500px at 0% 50%, var(--color-gold-glow) 0%, transparent 60%),
            var(--color-surface-hover);
        }

        .features__header {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-4);
          margin-bottom: var(--space-16);
        }

        .features__grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-5);
        }

        .features__card {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          padding: var(--space-8);
          background: var(--color-surface-elevated);
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-sm);
          transition:
            opacity var(--duration-slower) var(--ease-out),
            transform var(--duration-slower) var(--ease-out),
            border-color var(--duration-normal) var(--ease-out),
            background var(--duration-normal) var(--ease-out),
            box-shadow var(--duration-normal) var(--ease-out);
        }

        .features__card:hover {
          border-color: var(--color-border-gold);
          box-shadow: var(--shadow-lg);
          transform: translateY(-2px);
        }

        .features__icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          background: var(--color-gold-glow);
          border: 1px solid var(--color-border-gold);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-gold);
        }

        @media (max-width: 1024px) {
          .features__grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .features__grid {
            grid-template-columns: 1fr;
          }

          .features__card {
            padding: var(--space-6);
          }
        }
      `}</style>
    </section>
  );
}
