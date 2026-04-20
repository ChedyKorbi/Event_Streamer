"use client";

import { useEffect, useRef } from "react";

const STATS = [
  { value: "10,000+", label: "Events Streamed" },
  { value: "500K+", label: "Guests Connected" },
  { value: "99.9%", label: "Uptime" },
  { value: "142", label: "Countries Reached" },
];

const PAIN_POINTS = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </svg>
    ),
    title: "Geographic Distance",
    description: "Families spread across continents with flights costing thousands.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 12l2 2 4-4" />
        <path d="M12 3c-1.2 0-2.4.6-3 1.5A3.5 3.5 0 005 8c-2.2 0-4 1.8-4 4s1.8 4 4 4h14c2.2 0 4-1.8 4-4s-1.8-4-4-4a3.5 3.5 0 00-4-3.5A3.5 3.5 0 0012 3z" />
      </svg>
    ),
    title: "Visa & Travel Barriers",
    description: "Visa restrictions, health constraints, or last-minute circumstances.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
    title: "No Good Solution Exists",
    description: "Zoom calls pointed at altars. Public Facebook streams. Nothing feels right.",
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

export function SocialProofSection() {
  const ref = useReveal();

  return (
    <section className="social-proof section-sm" ref={ref}>
      <div className="container">
        <div className="social-proof__grid">
          {STATS.map((stat) => (
            <div key={stat.label} className="social-proof__item reveal">
              <span className="social-proof__value">{stat.value}</span>
              <span className="social-proof__label">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .social-proof {
          border-top: 1px solid var(--color-border-gold);
          border-bottom: 1px solid var(--color-border);
          background:
            linear-gradient(90deg, transparent 0%, var(--color-gold-glow) 50%, transparent 100%),
            var(--color-surface-elevated);
          position: relative;
        }

        .social-proof__grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-8);
          text-align: center;
        }

        .social-proof__item {
          padding: var(--space-4);
        }

        .social-proof__value {
          display: block;
          font-family: var(--font-display);
          font-size: var(--text-4xl);
          font-weight: 700;
          background: linear-gradient(135deg, var(--color-gold), var(--color-gold-dark));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: var(--space-1);
        }

        .social-proof__label {
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--color-text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        @media (max-width: 768px) {
          .social-proof__grid {
            grid-template-columns: repeat(2, 1fr);
            gap: var(--space-6) var(--space-4);
          }

          .social-proof__value {
            font-size: var(--text-3xl);
          }
        }
      `}</style>
    </section>
  );
}

export function ProblemSection() {
  const ref = useReveal();

  return (
    <section className="problem section" id="problem" ref={ref}>
      <div className="container">
        <div className="problem__header reveal">
          <span className="kicker">The Problem</span>
          <h2 className="display-lg" style={{ maxWidth: 700 }}>
            The moments that matter most shouldn&rsquo;t be&nbsp;missed
          </h2>
          <p className="body-lg" style={{ maxWidth: 600 }}>
            Every year, hundreds of millions of people miss significant life events — weddings,
            births, funerals, graduations — due to circumstances beyond their control.
          </p>
        </div>

        <div className="problem__cards">
          {PAIN_POINTS.map((point, i) => (
            <article
              key={point.title}
              className={`problem__card card-glass reveal`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="problem__icon">{point.icon}</div>
              <h3 className="heading-md">{point.title}</h3>
              <p className="body-sm">{point.description}</p>
            </article>
          ))}
        </div>
      </div>

      <style>{`
        .problem {
          background:
            radial-gradient(1200px 600px at 80% 0%, var(--color-gold-glow) 0%, transparent 60%),
            radial-gradient(800px 400px at 10% 100%, rgba(184, 148, 77, 0.08) 0%, transparent 50%),
            var(--color-surface);
        }

        .problem__header {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-4);
          margin-bottom: var(--space-16);
        }

        .problem__cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-6);
        }

        .problem__card {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
          padding: var(--space-8);
          text-align: center;
          align-items: center;
          background: var(--color-surface-elevated);
          border: 1px solid var(--color-border);
          box-shadow: var(--shadow-md);
        }

        .problem__icon {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-lg);
          background: var(--color-gold-glow);
          border: 1px solid var(--color-border-gold);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        @media (max-width: 768px) {
          .problem__cards {
            grid-template-columns: 1fr;
            gap: var(--space-4);
          }
        }
      `}</style>
    </section>
  );
}
