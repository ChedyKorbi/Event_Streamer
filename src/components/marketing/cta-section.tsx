"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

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
      { threshold: 0.15 }
    );

    const children = el.querySelectorAll(".reveal");
    children.forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, []);

  return ref;
}

export function TestimonialSection() {
  const ref = useReveal();

  return (
    <section className="testimonial section" ref={ref}>
      <div className="container">
        <div className="testimonial__card card-gold reveal">
          <svg
            className="testimonial__quote-mark"
            width="48"
            height="48"
            viewBox="0 0 48 48"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M14 24.5C14 20.5 17.5 17 21.5 17V13C15.5 13 10 18 10 24.5C10 31 14 35 18.5 35C21.5 35 24 32.5 24 29.5C24 26.5 21.5 24 18.5 24C17 24 15.5 24.5 14 24.5ZM34 24.5C34 20.5 37.5 17 41.5 17V13C35.5 13 30 18 30 24.5C30 31 34 35 38.5 35C41.5 35 44 32.5 44 29.5C44 26.5 41.5 24 38.5 24C37 24 35.5 24.5 34 24.5Z"
              fill="var(--color-gold)"
              opacity="0.3"
            />
          </svg>

          <blockquote className="testimonial__text">
            My grandmother in Morocco watched my entire wedding live from her living room. She was
            crying with joy. Virtual Guest made her feel like she was in the front row with us. I
            cannot imagine our day without it.
          </blockquote>

          <div className="testimonial__author">
            <div className="testimonial__avatar">S</div>
            <div>
              <p className="testimonial__name">Sophie Benali</p>
              <p className="testimonial__role">Wedding, September 2025</p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .testimonial__card {
          position: relative;
          max-width: 800px;
          margin: 0 auto;
          padding: var(--space-12);
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-8);
          overflow: hidden;
        }

        .testimonial__quote-mark {
          flex-shrink: 0;
        }

        .testimonial__text {
          font-family: var(--font-display);
          font-size: clamp(var(--text-lg), 2.5vw, var(--text-2xl));
          line-height: 1.5;
          color: var(--color-text-primary);
          font-style: italic;
          font-weight: 400;
        }

        .testimonial__author {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .testimonial__avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--color-gold), var(--color-gold-dark));
          color: var(--color-black);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: var(--text-lg);
        }

        .testimonial__name {
          font-weight: 600;
          font-size: var(--text-sm);
          margin: 0;
        }

        .testimonial__role {
          font-size: var(--text-xs);
          color: var(--color-text-muted);
          margin: 0;
        }

        @media (max-width: 640px) {
          .testimonial__card {
            padding: var(--space-8) var(--space-6);
          }
        }
      `}</style>
    </section>
  );
}

export function CtaSection() {
  const ref = useReveal();

  return (
    <section className="cta-section section" ref={ref}>
      <div className="container">
        <div className="cta-section__inner reveal">
          <div className="cta-section__glow" aria-hidden="true" />

          <span className="kicker">Get Started</span>
          <h2 className="display-lg">
            Ready to bring everyone&nbsp;together?
          </h2>
          <p className="body-lg" style={{ maxWidth: 520, textAlign: "center" }}>
            Create your first event in under 5 minutes. No credit card required. Give every loved
            one a front&#8209;row&nbsp;seat.
          </p>

          <div style={{ display: "flex", gap: "var(--space-4)", flexWrap: "wrap", justifyContent: "center" }}>
            <Link href="/signup" className="btn btn-primary btn-lg">
              Create Your Event
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M6.5 3.5L11 8l-4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <Link href="/login" className="btn btn-lg">
              Sign In
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .cta-section {
          padding-bottom: var(--space-32);
        }

        .cta-section__inner {
          position: relative;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-6);
          padding: var(--space-20) var(--space-8);
          border-radius: var(--radius-xl);
          border: 1px solid var(--color-border-gold);
          background: linear-gradient(135deg, rgba(201,169,110,0.06), transparent 60%);
          overflow: hidden;
        }

        .cta-section__glow {
          position: absolute;
          top: -200px;
          left: 50%;
          transform: translateX(-50%);
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(201,169,110,0.1) 0%, transparent 60%);
          pointer-events: none;
        }

        .cta-section__inner > * {
          position: relative;
          z-index: 1;
        }

        @media (max-width: 640px) {
          .cta-section__inner {
            padding: var(--space-12) var(--space-6);
          }
        }
      `}</style>
    </section>
  );
}
