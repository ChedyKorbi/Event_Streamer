"use client";

import { useEffect, useRef } from "react";

import type { GiftRegistryLink } from "@/lib/types";

interface GiftModalProps {
  isOpen: boolean;
  links: GiftRegistryLink[];
  onClose: () => void;
}

export function GiftModal({ isOpen, links, onClose }: GiftModalProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusableSelectors =
      'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

    const focusableElements = contentRef.current?.querySelectorAll<HTMLElement>(focusableSelectors);
    focusableElements?.[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }

      if (event.key !== "Tab" || !focusableElements || focusableElements.length === 0) {
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="vg-modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="vg-modal"
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-modal-heading"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="vg-modal-header">
          <h2 id="gift-modal-heading" className="vg-display-sm">
            Celebrate with a gift
          </h2>
          <button type="button" className="vg-modal-close" onClick={onClose} aria-label="Close gift registry modal">
            Close
          </button>
        </header>

        <div className="vg-modal-list">
          {links.slice(0, 5).map((link) => (
            <article key={link.id} className="vg-gift-item">
              <div>
                <p className="vg-gift-platform">{link.platform.toUpperCase()}</p>
                <h3>{link.label}</h3>
              </div>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="vg-btn vg-btn-primary">
                View Registry
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
