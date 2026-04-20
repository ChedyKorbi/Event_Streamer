"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

interface AttendEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoin: (value: string) => void;
}

function extractSlug(value: string): string {
  const trimmedValue = value.trim();
  if (!trimmedValue) return "";
  
  try {
    if (trimmedValue.startsWith("http://") || trimmedValue.startsWith("https://")) {
      const parsedUrl = new URL(trimmedValue);
      const segments = parsedUrl.pathname.split("/").filter(Boolean);
      return segments.at(-1) ?? "";
    }
  } catch {
    // Fall through
  }
  
  const segments = trimmedValue.split(/[/?#]/).filter(Boolean);
  return segments.at(-1) ?? trimmedValue;
}

export function AttendEventModal({ isOpen, onClose, onJoin }: AttendEventModalProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [value, setValue] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  const extractedSlug = extractSlug(value);
  const [origin, setOrigin] = useState("");
  
  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);
  
  const previewUrl = extractedSlug && origin ? `${origin}/watch/${extractedSlug}` : "";

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    contentRef.current?.querySelector<HTMLInputElement>("input")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setValue("");
      setIsCopied(false);
    }
  }, [isOpen]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onJoin(value);
    onClose();
  }

  async function handleCopyLink() {
    if (!previewUrl) return;
    try {
      await navigator.clipboard.writeText(previewUrl);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      // Ignore copy errors
    }
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div className="attend-modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="attend-modal"
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="attend-event-heading"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="attend-modal-header">
          <div className="attend-modal-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
          <div className="attend-modal-title-group">
            <h2 id="attend-event-heading" className="attend-modal-title">
              Attend an Event
            </h2>
            <p className="attend-modal-subtitle">Enter an invite link or event code to join</p>
          </div>
          <button type="button" className="attend-modal-close" onClick={onClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <form className="attend-form" onSubmit={handleSubmit}>
          <div className="attend-input-group">
            <label htmlFor="attend-event-input" className="attend-label">Event Link or Code</label>
            <input
              id="attend-event-input"
              className="attend-input"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="Paste invite link (e.g., https://.../watch/event-name) or just the event code"
              autoComplete="off"
            />
            <p className="attend-hint">Paste a full URL or just the event slug — we'll figure it out</p>
          </div>

          {previewUrl && (
            <div className="attend-link-preview">
              <div className="attend-link-header">
                <span className="attend-link-label">Your watch link</span>
                <button type="button" className="attend-copy-btn" onClick={handleCopyLink}>
                  {isCopied ? (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      Copy Link
                    </>
                  )}
                </button>
              </div>
              <a 
                href={previewUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="attend-link-url"
                onClick={(e) => {
                  e.preventDefault();
                  onJoin(value);
                  onClose();
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
                {previewUrl}
              </a>
            </div>
          )}

          <div className="attend-actions">
            <button type="button" className="attend-btn attend-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button 
              type="submit" 
              className="attend-btn attend-btn-primary"
              disabled={!extractedSlug}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Join Event
            </button>
          </div>
        </form>
      </section>

      <style>{`
        .attend-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(9, 9, 11, 0.6);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          z-index: 1000;
          animation: fadeIn 200ms ease-out;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .attend-modal {
          background: white;
          border-radius: 20px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05);
          width: 100%;
          max-width: 520px;
          overflow: hidden;
          animation: slideUp 300ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(20px) scale(0.98);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .attend-modal-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem 1.5rem 0;
        }

        .attend-modal-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .attend-modal-title-group {
          flex: 1;
        }

        .attend-modal-title {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 700;
          color: #09090b;
          margin: 0;
        }

        .attend-modal-subtitle {
          font-size: 0.9rem;
          color: #71717a;
          margin: 0.25rem 0 0 0;
        }

        .attend-modal-close {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: none;
          background: #f5f5f4;
          color: #71717a;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 150ms ease-out;
          flex-shrink: 0;
        }

        .attend-modal-close:hover {
          background: #e7e5e4;
          color: #09090b;
        }

        .attend-form {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .attend-input-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .attend-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #52525b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .attend-input {
          width: 100%;
          padding: 0.875rem 1rem;
          font-size: 1rem;
          border: 1.5px solid #e7e5e4;
          border-radius: 12px;
          background: #fafaf9;
          color: #09090b;
          transition: all 200ms ease-out;
          font-family: inherit;
        }

        .attend-input:focus {
          outline: none;
          border-color: #b8944d;
          background: white;
          box-shadow: 0 0 0 3px rgba(184, 148, 77, 0.15);
        }

        .attend-input::placeholder {
          color: #a1a1aa;
        }

        .attend-hint {
          font-size: 0.8rem;
          color: #a1a1aa;
          margin: 0;
        }

        .attend-link-preview {
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
          border: 1.5px solid #e7e5e4;
          border-radius: 12px;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .attend-link-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }

        .attend-link-label {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #71717a;
        }

        .attend-copy-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.4rem 0.75rem;
          font-size: 0.8rem;
          font-weight: 600;
          color: #b8944d;
          background: white;
          border: 1px solid #e7e5e4;
          border-radius: 8px;
          cursor: pointer;
          transition: all 150ms ease-out;
        }

        .attend-copy-btn:hover {
          border-color: #b8944d;
          background: rgba(184, 148, 77, 0.05);
        }

        .attend-link-url {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: #b8944d;
          font-weight: 500;
          text-decoration: none;
          word-break: break-all;
          padding: 0.5rem;
          margin: -0.5rem;
          border-radius: 8px;
          transition: background 150ms ease-out;
        }

        .attend-link-url:hover {
          background: rgba(184, 148, 77, 0.1);
        }

        .attend-actions {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
          padding-top: 0.5rem;
        }

        .attend-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          font-family: var(--font-heading);
          font-size: 0.9rem;
          font-weight: 600;
          border-radius: 10px;
          cursor: pointer;
          transition: all 200ms ease-out;
          border: none;
        }

        .attend-btn-primary {
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          color: white;
          box-shadow: 0 4px 16px rgba(184, 148, 77, 0.3);
        }

        .attend-btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(184, 148, 77, 0.4);
        }

        .attend-btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .attend-btn-secondary {
          background: #f5f5f4;
          color: #52525b;
        }

        .attend-btn-secondary:hover {
          background: #e7e5e4;
          color: #09090b;
        }
      `}</style>
    </div>
  );
}
