"use client";

// SVG Icons
const VideoIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="23 7 16 12 23 17 23 7"></polygon>
    <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
  </svg>
);

const ShareIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="18" cy="5" r="3"></circle>
    <circle cx="6" cy="12" r="3"></circle>
    <circle cx="18" cy="19" r="3"></circle>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
  </svg>
);

const SettingsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24M1 12h6m6 0h6m-17.78 7.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
  </svg>
);

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

const MessageIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
  </svg>
);

const HeartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
  </svg>
);

export function PremiumGuestPortalWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="premium-guest-portal">
      {/* Premium Header with event info and stats */}
      <header className="guest-portal-header">
        <div className="header-top">
          <div className="header-content">
            <div className="header-badge">
              <VideoIcon />
              LIVE EVENT
            </div>
            <h1 className="header-event-name">Join the Celebration</h1>
            <p className="header-subtitle">You&apos;re invited to experience this moment together</p>
          </div>
          <div className="header-actions">
            <button className="action-button action-share" title="Share event">
              <ShareIcon />
              Share
            </button>
            <button className="action-button action-settings" title="Event settings">
              <SettingsIcon />
              Settings
            </button>
          </div>
        </div>

        {/* Stats Cards in Header - Rounded Gold Design */}
        <div className="header-stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <EyeIcon />
            </div>
            <span className="stat-value">156</span>
            <span className="stat-label">Watching</span>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <MessageIcon />
            </div>
            <span className="stat-value">342</span>
            <span className="stat-label">Messages</span>
          </div>
          <div className="stat-card">
            <div className="stat-icon">
              <HeartIcon />
            </div>
            <span className="stat-value">4.8</span>
            <span className="stat-label">Loved It</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="guest-portal-content">
        {children}
      </div>

      <style>{`
        .premium-guest-portal {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
        }

        /* --- PREMIUM HEADER --- */
        .guest-portal-header {
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          color: white;
          padding: 2.5rem;
          border-bottom: 3px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 8px 32px rgba(184, 148, 77, 0.2);
        }

        .header-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 2rem;
          margin-bottom: 2rem;
        }

        .header-content {
          flex: 1;
        }

        .header-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-family: var(--font-heading);
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          background: rgba(255, 255, 255, 0.2);
          padding: 0.5rem 1rem;
          border-radius: 50px;
          margin-bottom: 1rem;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          color: white;
        }

        .header-badge svg {
          stroke: white;
          width: 16px;
          height: 16px;
        }

        .header-event-name {
          font-family: var(--font-display);
          font-size: 2rem;
          font-weight: 700;
          color: white;
          margin: 0 0 0.5rem 0;
        }

        .header-subtitle {
          font-family: var(--font-body);
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.85);
          margin: 0;
        }

        .header-actions {
          display: flex;
          gap: 1rem;
        }

        .action-button {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: rgba(255, 255, 255, 0.15);
          border: 1.5px solid rgba(255, 255, 255, 0.3);
          border-radius: 10px;
          color: white;
          font-family: var(--font-heading);
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 200ms ease-out;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        .action-button:hover {
          background: rgba(255, 255, 255, 0.25);
          border-color: rgba(255, 255, 255, 0.5);
          transform: translateY(-2px);
        }

        .action-button svg {
          stroke: white;
          width: 18px;
          height: 18px;
        }

        /* --- HEADER STATS GRID --- */
        .header-stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.12);
          border: 1.5px solid rgba(255, 255, 255, 0.25);
          border-radius: 20px;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          transition: all 250ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .stat-card:hover {
          background: rgba(255, 255, 255, 0.18);
          border-color: rgba(255, 255, 255, 0.4);
          transform: translateY(-4px);
        }

        .stat-icon {
          width: 40px;
          height: 40px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 200ms ease-out;
        }

        .stat-card:hover .stat-icon {
          background: rgba(255, 255, 255, 0.3);
          transform: scale(1.1);
        }

        .stat-icon svg {
          stroke: white;
          stroke-linecap: round;
          stroke-linejoin: round;
          width: 20px;
          height: 20px;
        }

        .stat-value {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 700;
          color: white;
        }

        .stat-label {
          font-family: var(--font-body);
          font-size: 0.75rem;
          color: rgba(255, 255, 255, 0.7);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          font-weight: 600;
        }

        /* --- MAIN CONTENT --- */
        .guest-portal-content {
          flex: 1;
          padding: 2.5rem;
          max-width: 1600px;
          margin: 0 auto;
          width: 100%;
        }

        /* --- RESPONSIVE --- */
        @media (max-width: 1024px) {
          .header-stats-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 1rem;
          }

          .stat-card {
            padding: 1.25rem 1rem;
          }
        }

        @media (max-width: 768px) {
          .guest-portal-header {
            padding: 1.5rem;
          }

          .header-top {
            flex-direction: column;
            align-items: flex-start;
            gap: 1.5rem;
            margin-bottom: 1.5rem;
          }

          .header-event-name {
            font-size: 1.5rem;
          }

          .header-actions {
            width: 100%;
          }

          .action-button {
            flex: 1;
            justify-content: center;
          }

          .header-stats-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .stat-card {
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
            padding: 1rem 1.25rem;
          }

          .stat-icon {
            width: 36px;
            height: 36px;
          }

          .stat-value {
            font-size: 1.25rem;
          }

          .guest-portal-content {
            padding: 1.5rem;
          }
        }

        @media (max-width: 480px) {
          .guest-portal-header {
            padding: 1rem;
          }

          .header-top {
            gap: 1rem;
          }

          .header-event-name {
            font-size: 1.25rem;
          }

          .header-subtitle {
            font-size: 0.9rem;
          }

          .header-actions {
            gap: 0.5rem;
          }

          .action-button {
            padding: 0.6rem 1rem;
            font-size: 0.8rem;
          }

          .stat-card {
            padding: 0.875rem 1rem;
          }

          .stat-value {
            font-size: 1.1rem;
          }

          .guest-portal-content {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
}
