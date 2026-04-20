import Link from "next/link";

const FOOTER_SECTIONS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How It Works", href: "#how-it-works" },
      { label: "Pricing", href: "#pricing" },
      { label: "Security", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
      { label: "Cookie Policy", href: "#" },
      { label: "GDPR", href: "#" },
    ],
  },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="divider-gold" style={{ marginBottom: "var(--space-16)" }} />

      <div className="site-footer__inner container">
        {/* Brand column */}
        <div className="site-footer__brand">
          <div className="site-footer__logo">
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="8" fill="url(#footer-logo-grad)" />
              <path
                d="M9 12L16 22L23 12"
                stroke="#09090B"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="footer-logo-grad" x1="0" y1="0" x2="32" y2="32">
                  <stop stopColor="#D4B97A" />
                  <stop offset="1" stopColor="#B8944D" />
                </linearGradient>
              </defs>
            </svg>
            <span className="site-footer__wordmark">Virtual Guest</span>
          </div>

          <p className="site-footer__tagline">
            Every loved one deserves a front&#8209;row&nbsp;seat.
          </p>
        </div>

        {/* Link columns */}
        {FOOTER_SECTIONS.map((section) => (
          <div className="site-footer__col" key={section.title}>
            <h4 className="site-footer__heading">{section.title}</h4>
            <ul className="site-footer__list">
              {section.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="site-footer__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="site-footer__bottom container">
        <p>&copy; {currentYear} Virtual Guest. All rights reserved.</p>

        <div className="site-footer__socials">
          {/* Twitter/X */}
          <a href="#" aria-label="Follow us on X" className="site-footer__social-link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </a>
          {/* Instagram */}
          <a href="#" aria-label="Follow us on Instagram" className="site-footer__social-link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
            </svg>
          </a>
          {/* LinkedIn */}
          <a href="#" aria-label="Follow us on LinkedIn" className="site-footer__social-link">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
          </a>
        </div>
      </div>

      <style>{`
        .site-footer {
          padding-bottom: var(--space-8);
        }

        .site-footer__inner {
          display: grid;
          grid-template-columns: 1.5fr repeat(3, 1fr);
          gap: var(--space-12);
          padding-bottom: var(--space-12);
        }

        .site-footer__brand {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        .site-footer__logo {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .site-footer__wordmark {
          font-family: var(--font-display);
          font-size: var(--text-lg);
          font-weight: 600;
        }

        .site-footer__tagline {
          color: var(--color-text-muted);
          font-size: var(--text-sm);
          max-width: 280px;
          line-height: var(--leading-relaxed);
        }

        .site-footer__heading {
          font-size: var(--text-xs);
          font-weight: 600;
          letter-spacing: var(--tracking-wider);
          text-transform: uppercase;
          color: var(--color-text-muted);
          margin-bottom: var(--space-4);
        }

        .site-footer__list {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }

        .site-footer__link {
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          transition: color var(--duration-fast) var(--ease-out);
        }

        .site-footer__link:hover {
          color: var(--color-gold);
        }

        .site-footer__bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: var(--space-8);
          border-top: 1px solid var(--color-border);
          font-size: var(--text-sm);
          color: var(--color-text-muted);
        }

        .site-footer__socials {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }

        .site-footer__social-link {
          color: var(--color-text-muted);
          transition: color var(--duration-fast) var(--ease-out);
        }

        .site-footer__social-link:hover {
          color: var(--color-gold);
        }

        @media (max-width: 768px) {
          .site-footer__inner {
            grid-template-columns: 1fr 1fr;
            gap: var(--space-8);
          }

          .site-footer__brand {
            grid-column: 1 / -1;
          }

          .site-footer__bottom {
            flex-direction: column;
            gap: var(--space-4);
            text-align: center;
          }
        }

        @media (max-width: 480px) {
          .site-footer__inner {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </footer>
  );
}
