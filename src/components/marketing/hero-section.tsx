"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const VIDEOS = [
  "/wedding_cover.mp4",
  "/grad_cover.mp4"
];

export function HeroSection() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [currentVideo, setCurrentVideo] = useState(0);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;

    function onMouse(e: MouseEvent) {
      const rect = el!.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      el!.style.setProperty("--glow-x", `${x}%`);
      el!.style.setProperty("--glow-y", `${y}%`);
    }

    el.addEventListener("mousemove", onMouse);
    return () => el.removeEventListener("mousemove", onMouse);
  }, []);

  const handleVideoEnded = () => {
    setCurrentVideo((prev) => (prev + 1) % VIDEOS.length);
  };

  return (
    <section className="hero" ref={heroRef} id="hero">
      {/* Video Background */}
      <div className="hero__video-container" aria-hidden="true">
        <video
          key={currentVideo}
          className="hero__video"
          src={VIDEOS[currentVideo]}
          autoPlay
          muted
          playsInline
          onEnded={handleVideoEnded}
        />
        <div className="hero__video-overlay" />
      </div>

      <div className="hero__content container">
        <div className="hero__text">
          <div className="badge badge-gold animate-fade-up">
            <span className="gold-dot" />
            Premium Event Streaming
          </div>

          <h1 className="display-xl animate-fade-up delay-1" style={{ color: "white" }}>
            Weddings, Graduations, Parties{" "}
            <span className="hero__highlight">Don&apos;t Miss a Beat</span>
          </h1>

          <p className="body-lg animate-fade-up delay-2" style={{ maxWidth: "540px", color: "rgba(255,255,255,0.85)" }}>
            Cinematic live streaming for life&apos;s most meaningful celebrations.
            Wherever you are, be there for the moments that matter.
            No downloads. No accounts. Just one tap&nbsp;away.
          </p>

          <div className="hero__ctas animate-fade-up delay-3">
            <Link href="/signup" className="btn btn-primary btn-lg">
              Get Started Free
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M6.5 3.5L11 8l-4.5 4.5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <a href="#how-it-works" className="btn btn-lg">
              See How It Works
            </a>
          </div>

          <div className="hero__trust animate-fade-up delay-4">
            <div className="hero__trust-item">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M13.5 4.5L6 12L2.5 8.5" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>No downloads required</span>
            </div>
            <div className="hero__trust-item">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M13.5 4.5L6 12L2.5 8.5" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Bank-grade encryption</span>
            </div>
            <div className="hero__trust-item">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M13.5 4.5L6 12L2.5 8.5" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>4K cinematic streaming</span>
            </div>
          </div>
        </div>

      </div>

      <style>{`
        .hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          padding: var(--space-32) 0 var(--space-20);
          overflow: hidden;
        }

        .hero__video-container {
          position: absolute;
          inset: 0;
          z-index: 0;
        }

        .hero__video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .hero__video-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            135deg,
            rgba(0, 0, 0, 0.75) 0%,
            rgba(0, 0, 0, 0.6) 50%,
            rgba(0, 0, 0, 0.75) 100%
          );
          z-index: 1;
        }

        .hero__ambient {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .hero__orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(120px);
        }

        .hero__orb--gold {
          width: 600px;
          height: 600px;
          top: -200px;
          right: -100px;
          background: radial-gradient(circle, rgba(201, 169, 110, 0.12) 0%, transparent 70%);
        }

        .hero__orb--warm {
          width: 500px;
          height: 500px;
          bottom: -200px;
          left: -100px;
          background: radial-gradient(circle, rgba(201, 169, 110, 0.06) 0%, transparent 70%);
        }

        .hero__grid-pattern {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px);
          background-size: 60px 60px;
          mask-image: radial-gradient(ellipse at var(--glow-x, 50%) var(--glow-y, 30%), black 0%, transparent 60%);
          -webkit-mask-image: radial-gradient(ellipse at var(--glow-x, 50%) var(--glow-y, 30%), black 0%, transparent 60%);
        }

        .hero__content {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          position: relative;
          z-index: 2;
          max-width: 900px;
          margin: 0 auto;
        }

        .hero__text {
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }

        .hero__highlight {
          background: linear-gradient(135deg, var(--color-gold-dark), var(--color-gold));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero__ctas {
          display: flex;
          gap: var(--space-4);
          flex-wrap: wrap;
        }

        .hero__trust {
          display: flex;
          gap: var(--space-6);
          flex-wrap: wrap;
        }

        .hero__trust-item {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          color: var(--color-text-muted);
        }

        /* Visual (right side) */
        .hero__visual {
          display: flex;
          justify-content: center;
          position: relative;
        }

        .hero__device {
          position: relative;
          width: 100%;
          max-width: 480px;
        }

        .hero__screen {
          border-radius: var(--radius-xl);
          border: 1px solid rgba(0, 0, 0, 0.1);
          overflow: hidden;
          background: var(--color-black);
          box-shadow: var(--shadow-xl);
        }

        .hero__preview {
          aspect-ratio: 16 / 10;
          background:
            linear-gradient(135deg, #1a1520 0%, #0d0a18 100%);
          position: relative;
          overflow: hidden;
        }

        .hero__preview::before {
          content: '';
          position: absolute;
          inset: 0;
          background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Ccircle cx='50' cy='50' r='1' fill='rgba(201,169,110,0.15)'/%3E%3C/svg%3E");
          opacity: 0.3;
        }

        .hero__preview-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(0deg, rgba(9,9,11,0.8) 0%, transparent 60%);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: var(--space-4);
        }

        .hero__preview-info {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .hero__floating-card {
          position: absolute;
          background: var(--color-surface);
          border: 1px solid var(--color-border-strong);
          border-radius: var(--radius-lg);
          padding: var(--space-3) var(--space-4);
          box-shadow: var(--shadow-lg);
          animation: float 4s ease-in-out infinite;
        }

        .hero__floating-card--msg {
          bottom: 40px;
          left: -40px;
          max-width: 220px;
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          animation-delay: 0s;
        }

        .hero__floating-card--viewers {
          top: 60px;
          right: -30px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          min-width: 72px;
          animation-delay: 1.5s;
        }

        .hero__avatar {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--color-gold), var(--color-gold-dark));
          color: var(--color-black);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
        }

        .hero__text {
          align-items: center;
        }

        .hero__ctas {
          justify-content: center;
        }

        .hero__trust {
          justify-content: center;
        }

        .hero__trust-item {
          color: rgba(255,255,255,0.7);
        }

        @media (max-width: 640px) {
          .hero {
            padding-top: var(--space-24);
          }
        }
      `}</style>
    </section>
  );
}
