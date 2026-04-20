"use client";

// SVG Icons for Stream Controls
const CameraIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="23 7 16 12 23 17 23 7"></polygon>
    <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
  </svg>
);

const AudioIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
  </svg>
);

const HealthIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
  </svg>
);

const AdvancedIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);

export function StreamControlsSection() {
  return (
    <section className="premium-section stream-controls-section">
      <div className="section-header">
        <div>
          <h3 className="section-title">Stream Controls</h3>
          <p className="section-description">Manage your live broadcast in real-time</p>
        </div>
      </div>

      <div className="controls-grid">
        <div className="control-card">
          <div className="control-icon"><CameraIcon /></div>
          <h4 className="control-title">Camera Settings</h4>
          <p className="control-description">Resolution, bitrate, encoder</p>
          <button className="control-btn">Configure</button>
        </div>

        <div className="control-card">
          <div className="control-icon"><AudioIcon /></div>
          <h4 className="control-title">Audio Settings</h4>
          <p className="control-description">Volume, input device, echo</p>
          <button className="control-btn">Configure</button>
        </div>

        <div className="control-card">
          <div className="control-icon"><HealthIcon /></div>
          <h4 className="control-title">Stream Health</h4>
          <p className="control-description">Monitor connection quality</p>
          <button className="control-btn">View Stats</button>
        </div>

        <div className="control-card">
          <div className="control-icon"><AdvancedIcon /></div>
          <h4 className="control-title">Advanced Options</h4>
          <p className="control-description">Custom encoding, network settings</p>
          <button className="control-btn">Advanced</button>
        </div>
      </div>

      {/* Stream CTA */}
      <div className="stream-cta-section">
        <div className="cta-content">
          <h4 className="cta-title">Stream from anywhere</h4>
          <p className="cta-description">Download our mobile app to stream your event with crystal-clear 4K quality directly from your phone.</p>
        </div>
        <div className="cta-actions">
          <button className="cta-button outline">iOS App</button>
          <button className="cta-button outline">Android App</button>
        </div>
      </div>

      <style>{`
        .premium-section {
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          padding: 2.5rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .section-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 2rem;
          margin-bottom: 2.5rem;
        }

        .section-title {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 700;
          color: #09090b;
          margin: 0 0 0.5rem 0;
        }

        .section-description {
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: #71717a;
          margin: 0;
        }

        .controls-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }

        .control-card {
          padding: 1.75rem;
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
          border: 1px solid #e7e5e4;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          transition: all 300ms cubic-bezier(0.16, 1, 0.3, 1);
          text-align: center;
        }

        .control-card:hover {
          border-color: #b8944d;
          background: white;
          box-shadow: 0 4px 16px rgba(184, 148, 77, 0.12);
          transform: translateY(-3px);
        }

        .control-icon {
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          margin: 0 auto;
        }

        .control-icon svg {
          stroke: white;
          stroke-linecap: round;
          stroke-linejoin: round;
          width: 28px;
          height: 28px;
        }

        .control-title {
          font-family: var(--font-heading);
          font-size: 1rem;
          font-weight: 700;
          color: #09090b;
          margin: 0;
        }

        .control-description {
          font-family: var(--font-body);
          font-size: 0.85rem;
          color: #71717a;
          margin: 0;
        }

        .control-btn {
          align-self: center;
          padding: 0.6rem 1.5rem;
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          color: white;
          border: none;
          border-radius: 8px;
          font-family: var(--font-heading);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 200ms ease-out;
          box-shadow: 0 2px 8px rgba(184, 148, 77, 0.2);
        }

        .control-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(184, 148, 77, 0.3);
        }

        .stream-cta-section {
          margin-top: 2rem;
          padding: 2rem;
          background: linear-gradient(135deg, #09090b 0%, #18181b 100%);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 2rem;
          color: white;
        }

        .cta-content {
          flex: 1;
        }

        .cta-title {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0 0 0.5rem 0;
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .cta-description {
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: rgba(255, 255, 255, 0.8);
          margin: 0;
        }

        .cta-actions {
          display: flex;
          gap: 1rem;
        }

        .cta-button {
          padding: 0.75rem 1.5rem;
          border-radius: 10px;
          font-family: var(--font-heading);
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 200ms ease-out;
        }

        .cta-button.outline {
          background: transparent;
          border: 1.5px solid rgba(255, 255, 255, 0.2);
          color: white;
        }

        .cta-button.outline:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: #b8944d;
        }

        @media (max-width: 1024px) {
          .controls-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .stream-cta-section {
            flex-direction: column;
            text-align: center;
          }
        }

        @media (max-width: 768px) {
          .controls-grid {
            grid-template-columns: 1fr;
          }
          .premium-section {
            padding: 1.5rem;
          }
        }
      `}</style>
    </section>
  );
}

interface QuickActionsSectionProps {
  onCreateEvent?: () => void;
}

export function QuickActionsSection({ onCreateEvent }: QuickActionsSectionProps) {
  // SVG Icons for Quick Actions
  const CreateIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 20h9"></path>
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
    </svg>
  );

  const ImportIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="17 8 12 3 7 8"></polyline>
      <line x1="12" y1="3" x2="12" y2="15"></line>
    </svg>
  );

  const EmailIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
      <polyline points="22,6 12,13 2,6"></polyline>
    </svg>
  );

  const AnalyticsIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="20" x2="18" y2="10"></line>
      <line x1="12" y1="20" x2="12" y2="4"></line>
      <line x1="6" y1="20" x2="6" y2="14"></line>
    </svg>
  );

  return (
    <section className="quick-actions-section">
      <div className="section-header">
        <div>
          <h3 className="section-title">Quick Actions</h3>
          <p className="section-description">Commonly used event management tools</p>
        </div>
      </div>

      <div className="actions-grid">
        <button className="action-card primary" onClick={onCreateEvent}>
          <span className="action-icon"><CreateIcon /></span>
          <span className="action-text">Create New Event</span>
        </button>

        <button className="action-card">
          <span className="action-icon"><ImportIcon /></span>
          <span className="action-text">Import Guest List</span>
        </button>

        <button className="action-card">
          <span className="action-icon"><EmailIcon /></span>
          <span className="action-text">Send Reminder</span>
        </button>

        <button className="action-card">
          <span className="action-icon"><AnalyticsIcon /></span>
          <span className="action-text">View Analytics</span>
        </button>
      </div>

      <style>{`
        .quick-actions-section {
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          padding: 2.5rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
          margin-top: 2.5rem;
        }

        .actions-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }

        .action-card {
          padding: 1.75rem;
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
          border: 1.5px solid #e7e5e4;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          cursor: pointer;
          transition: all 300ms cubic-bezier(0.16, 1, 0.3, 1);
          text-align: center;
          font-family: var(--font-heading);
        }

        .action-card:hover {
          border-color: #b8944d;
          background: white;
          box-shadow: 0 4px 16px rgba(184, 148, 77, 0.12);
          transform: translateY(-3px);
        }

        .action-card.primary {
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          border-color: #b8944d;
          color: white;
        }

        .action-card.primary:hover {
          box-shadow: 0 8px 24px rgba(184, 148, 77, 0.3);
        }

        .action-icon {
          width: 48px;
          height: 48px;
          background: rgba(184, 148, 77, 0.1);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #b8944d;
          transition: all 300ms ease-out;
        }

        .action-icon svg {
          stroke: currentColor;
          stroke-linecap: round;
          stroke-linejoin: round;
          width: 24px;
          height: 24px;
        }

        .action-card.primary .action-icon {
          background: rgba(255, 255, 255, 0.2);
          color: white;
        }

        .action-card:hover .action-icon {
          background: #b8944d;
          color: white;
          transform: scale(1.1);
        }

        .action-card.primary:hover .action-icon {
          background: white;
          color: #b8944d;
        }

        .action-text {
          font-size: 0.9rem;
          font-weight: 600;
          color: inherit;
        }

        .action-card.primary .action-text {
          color: white;
        }

        @media (max-width: 1024px) {
          .actions-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .actions-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
