"use client";

import { useEffect, useRef, useState } from "react";

interface GoLiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  eventName: string;
  isLoading: boolean;
}

export function GoLiveModal({ isOpen, onClose, onConfirm, eventName, isLoading }: GoLiveModalProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isLoading) {
        onClose();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose, isLoading]);

  if (!isOpen) return null;

  return (
    <div className="golive-modal-backdrop" role="presentation" onClick={isLoading ? undefined : onClose}>
      <section
        className="golive-modal"
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="golive-heading"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="golive-modal-header">
          <div className="golive-modal-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="3" fill="currentColor" />
            </svg>
          </div>
          <div className="golive-modal-title-group">
            <h2 id="golive-heading" className="golive-modal-title">
              Go Live?
            </h2>
            <p className="golive-modal-subtitle">You are about to start streaming</p>
          </div>
          <button type="button" className="golive-modal-close" onClick={isLoading ? undefined : onClose} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <div className="golive-modal-body">
          <div className="golive-event-info">
            <span className="golive-label">Event</span>
            <span className="golive-event-name">{eventName}</span>
          </div>

          <div className="golive-warning">
            <div className="golive-warning-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <div className="golive-warning-content">
              <p className="golive-warning-title">Are you sure?</p>
              <p className="golive-warning-text">
                Starting the stream will make your event visible to all invited guests. 
                Ensure your camera and microphone are ready before proceeding.
              </p>
            </div>
          </div>

          <div className="golive-viewer-limit">
            <div className="viewer-limit-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div className="viewer-limit-content">
              <p className="viewer-limit-title">Viewer Limit: 4-6 people</p>
              <p className="viewer-limit-text">
                This free streaming supports up to 4-6 viewers. Quality may degrade with more viewers. 
                For larger audiences (50+), consider upgrading to a paid streaming service.
              </p>
            </div>
          </div>

          <div className="golive-checklist">
            <label className="golive-checkitem">
              <input type="checkbox" checked readOnly />
              <span>Camera is connected</span>
            </label>
            <label className="golive-checkitem">
              <input type="checkbox" checked readOnly />
              <span>Microphone is working</span>
            </label>
            <label className="golive-checkitem">
              <input type="checkbox" checked readOnly />
              <span>Good internet connection</span>
            </label>
          </div>
        </div>

        <div className="golive-actions">
          <button type="button" className="golive-btn golive-btn-secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </button>
          <button type="button" className="golive-btn golive-btn-primary" onClick={onConfirm} disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="golive-spinner" />
                Starting Stream...
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                </svg>
                Yes, Go Live
              </>
            )}
          </button>
        </div>
      </section>

      <style>{`
        .golive-modal-backdrop {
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

        .golive-modal {
          background: white;
          border-radius: 20px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05);
          width: 100%;
          max-width: 480px;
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

        .golive-modal-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem 1.5rem 0;
        }

        .golive-modal-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        .golive-modal-title-group {
          flex: 1;
        }

        .golive-modal-title {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 700;
          color: #09090b;
          margin: 0;
        }

        .golive-modal-subtitle {
          font-size: 0.9rem;
          color: #71717a;
          margin: 0.25rem 0 0 0;
        }

        .golive-modal-close {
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

        .golive-modal-close:hover:not(:disabled) {
          background: #e7e5e4;
          color: #09090b;
        }

        .golive-modal-close:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .golive-modal-body {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .golive-event-info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          padding: 1rem;
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
          border-radius: 12px;
          border: 1px solid #e7e5e4;
        }

        .golive-label {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #71717a;
        }

        .golive-event-name {
          font-family: var(--font-display);
          font-size: 1.125rem;
          font-weight: 600;
          color: #09090b;
        }

        .golive-warning {
          display: flex;
          gap: 0.875rem;
          padding: 1rem;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border: 1px solid #f59e0b;
          border-radius: 12px;
        }

        .golive-warning-icon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: #f59e0b;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .golive-warning-content {
          flex: 1;
        }

        .golive-warning-title {
          font-weight: 700;
          color: #92400e;
          margin: 0 0 0.25rem 0;
        }

        .golive-warning-text {
          font-size: 0.85rem;
          color: #a16207;
          margin: 0;
          line-height: 1.5;
        }

        .golive-checklist {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .golive-checkitem {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          font-size: 0.9rem;
          color: #52525b;
          cursor: default;
        }

        .golive-checkitem input {
          width: 18px;
          height: 18px;
          accent-color: #b8944d;
        }

        .golive-actions {
          display: flex;
          gap: 0.75rem;
          justify-content: flex-end;
          padding: 0 1.5rem 1.5rem;
        }

        .golive-btn {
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

        .golive-btn-primary {
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          color: white;
          box-shadow: 0 4px 16px rgba(220, 38, 38, 0.3);
        }

        .golive-btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(220, 38, 38, 0.4);
        }

        .golive-btn-primary:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .golive-btn-secondary {
          background: #f5f5f4;
          color: #52525b;
        }

        .golive-btn-secondary:hover:not(:disabled) {
          background: #e7e5e4;
          color: #09090b;
        }

        .golive-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
