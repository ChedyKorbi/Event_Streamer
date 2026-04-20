"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 40);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  return (
    <header
      className={`navbar ${isScrolled ? "navbar--scrolled" : ""}`}
      role="banner"
    >
      <div className="navbar__inner">
        {/* Logo */}
        <Link href="/" className="navbar__logo" aria-label="Virtual Guest home">
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
          >
            <rect
              width="32"
              height="32"
              rx="8"
              fill="url(#logo-grad)"
            />
            <path
              d="M9 12L16 22L23 12"
              stroke="#09090B"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient
                id="logo-grad"
                x1="0"
                y1="0"
                x2="32"
                y2="32"
              >
                <stop stopColor="#D4B97A" />
                <stop offset="1" stopColor="#B8944D" />
              </linearGradient>
            </defs>
          </svg>
          <span className="navbar__wordmark">Virtual Guest</span>
        </Link>

        {/* Desktop nav */}
        <nav className="navbar__links" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="navbar__link">
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="navbar__actions">
          <Link href="/login" className="btn btn-ghost">
            Sign In
          </Link>
          <Link href="/signup" className="btn btn-primary">
            Get Started
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="navbar__hamburger"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          aria-label={isMobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMobileOpen}
        >
          <span className={`navbar__hamburger-line ${isMobileOpen ? "is-open" : ""}`} />
          <span className={`navbar__hamburger-line ${isMobileOpen ? "is-open" : ""}`} />
          <span className={`navbar__hamburger-line ${isMobileOpen ? "is-open" : ""}`} />
        </button>
      </div>

      {/* Mobile drawer */}
      {isMobileOpen && (
        <div className="navbar__mobile-backdrop" onClick={() => setIsMobileOpen(false)}>
          <nav
            className="navbar__mobile-drawer"
            onClick={(e) => e.stopPropagation()}
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="navbar__mobile-link"
                onClick={() => setIsMobileOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <hr className="divider" style={{ margin: "var(--space-4) 0" }} />
            <Link
              href="/login"
              className="btn btn-ghost"
              style={{ justifyContent: "center" }}
              onClick={() => setIsMobileOpen(false)}
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="btn btn-primary"
              style={{ justifyContent: "center" }}
              onClick={() => setIsMobileOpen(false)}
            >
              Get Started
            </Link>
          </nav>
        </div>
      )}

      <style>{`
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: var(--z-sticky);
          transition: background var(--duration-normal) var(--ease-out),
                      border-color var(--duration-normal) var(--ease-out),
                      backdrop-filter var(--duration-normal) var(--ease-out);
          border-bottom: 1px solid transparent;
        }

        .navbar--scrolled {
          background: rgba(255, 255, 255, 0.85); /* Light glass */
          backdrop-filter: blur(16px) saturate(1.2);
          -webkit-backdrop-filter: blur(16px) saturate(1.2);
          border-bottom-color: var(--color-border);
        }

        .navbar__inner {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-8);
          padding: var(--space-4) var(--space-6);
        }

        .navbar__logo {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          text-decoration: none;
          color: var(--color-text-primary);
          flex-shrink: 0;
        }

        .navbar__wordmark {
          font-family: var(--font-display);
          font-size: var(--text-lg);
          font-weight: 600;
          letter-spacing: -0.01em;
        }

        .navbar__links {
          display: flex;
          align-items: center;
          gap: var(--space-8);
        }

        .navbar__link {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          transition: color var(--duration-fast) var(--ease-out);
          font-weight: 500;
        }

        .navbar__link:hover {
          color: var(--color-text-primary);
        }

        .navbar__actions {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .navbar__hamburger {
          display: none;
          flex-direction: column;
          gap: 5px;
          border: none;
          background: none;
          cursor: pointer;
          padding: var(--space-2);
        }

        .navbar__hamburger-line {
          width: 22px;
          height: 2px;
          background: var(--color-text-primary);
          border-radius: 2px;
          transition: transform var(--duration-normal) var(--ease-out),
                      opacity var(--duration-normal) var(--ease-out);
        }

        .navbar__hamburger-line.is-open:nth-child(1) {
          transform: translateY(7px) rotate(45deg);
        }
        .navbar__hamburger-line.is-open:nth-child(2) {
          opacity: 0;
        }
        .navbar__hamburger-line.is-open:nth-child(3) {
          transform: translateY(-7px) rotate(-45deg);
        }

        .navbar__mobile-backdrop {
          position: fixed;
          inset: 0;
          z-index: var(--z-overlay);
          background: var(--color-overlay);
          animation: fade-in var(--duration-fast) var(--ease-out);
        }

        .navbar__mobile-drawer {
          position: absolute;
          top: 0;
          right: 0;
          width: min(320px, 85vw);
          height: 100%;
          background: var(--color-surface);
          border-left: 1px solid var(--color-border);
          padding: var(--space-20) var(--space-6) var(--space-6);
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          animation: slide-in-right var(--duration-normal) var(--ease-out);
        }

        .navbar__mobile-link {
          display: block;
          padding: var(--space-3) 0;
          font-size: var(--text-lg);
          color: var(--color-text-primary);
          font-weight: 500;
        }

        @media (max-width: 768px) {
          .navbar__links,
          .navbar__actions {
            display: none;
          }

          .navbar__hamburger {
            display: flex;
          }
        }
      `}</style>
    </header>
  );
}
