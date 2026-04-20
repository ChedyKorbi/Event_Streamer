"use client";

import { useState } from "react";

interface AnalyticsMetric {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down" | "stable";
  icon: React.ReactNode;
}

// SVG Icons
const PeopleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
  </svg>
);

const TrendingUpIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
    <polyline points="17 6 23 6 23 12"></polyline>
  </svg>
);

const ChatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
  </svg>
);

const GiftIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="20 12 20 22 4 22 4 12"></polyline>
    <rect x="2" y="7" width="20" height="5"></rect>
    <path d="M12 22V7m0-4h5v4H7v-4h5z"></path>
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="23 7 16 12 23 17 23 7"></polygon>
    <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
  </svg>
);

const StarIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2">
    <polygon points="12 2 15.09 10.26 23.77 11.36 17.88 17.14 19.54 25.88 12 21.77 4.46 25.88 6.12 17.14 0.23 11.36 8.91 10.26 12 2"></polygon>
  </svg>
);

export function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState<"24h" | "7d" | "30d">("24h");

  const metrics: AnalyticsMetric[] = [
    {
      label: "Total Viewers",
      value: "1,247",
      change: "+23% from last period",
      trend: "up",
      icon: <PeopleIcon />,
    },
    {
      label: "Avg Watch Time",
      value: "28:45",
      change: "+5 min from average",
      trend: "up",
      icon: <ClockIcon />,
    },
    {
      label: "Peak Concurrent",
      value: "156",
      change: "New record!",
      trend: "up",
      icon: <TrendingUpIcon />,
    },
    {
      label: "Engagement Rate",
      value: "84%",
      change: "+12% from previous",
      trend: "up",
      icon: <ChatIcon />,
    },
  ];

  const viewershipData = [
    { time: "12 AM", viewers: 12 },
    { time: "3 AM", viewers: 8 },
    { time: "6 AM", viewers: 45 },
    { time: "9 AM", viewers: 89 },
    { time: "12 PM", viewers: 156 },
    { time: "3 PM", viewers: 142 },
    { time: "6 PM", viewers: 98 },
    { time: "9 PM", viewers: 34 },
  ];

  return (
    <div className="analytics-dashboard">
      {/* Header */}
      <div className="analytics-header">
        <div>
          <h1 className="analytics-title">Analytics & Insights</h1>
          <p className="analytics-subtitle">Real-time performance metrics for your event</p>
        </div>
        <div className="analytics-controls">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as "24h" | "7d" | "30d")}
            className="time-range-select"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="metrics-grid">
        {metrics.map((metric) => (
          <div key={metric.label} className="metric-card">
            <div className="metric-header">
              <div className="metric-icon">{metric.icon}</div>
              <span className={`trend-badge trend-${metric.trend}`}>
                {metric.trend === "up" && "↑"}
                {metric.trend === "down" && "↓"}
                {metric.trend === "stable" && "→"}
              </span>
            </div>
            <p className="metric-label">{metric.label}</p>
            <h3 className="metric-value">{metric.value}</h3>
            <p className="metric-change">{metric.change}</p>
          </div>
        ))}
      </div>

      {/* Viewership Chart */}
      <div className="chart-section">
        <div className="chart-header">
          <h2 className="chart-title">Viewership Timeline</h2>
          <p className="chart-description">Live viewer count throughout your event</p>
        </div>

        <div className="chart-container">
          <div className="chart-bars">
            {viewershipData.map((data, index) => {
              const maxViewers = Math.max(...viewershipData.map((d) => d.viewers));
              const height = (data.viewers / maxViewers) * 100;

              return (
                <div key={index} className="bar-wrapper">
                  <div className="bar-container">
                    <div
                      className="bar"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className="bar-label">{data.time}</span>
                </div>
              );
            })}
          </div>

          <div className="chart-y-axis">
            <span>156</span>
            <span>117</span>
            <span>78</span>
            <span>39</span>
            <span>0</span>
          </div>
        </div>
      </div>

      {/* Engagement Section */}
      <div className="engagement-grid">
        <div className="engagement-card">
          <div className="engagement-icon">💬</div>
          <h3 className="engagement-title">Messages</h3>
          <p className="engagement-value">342</p>
          <p className="engagement-subtitle">Digital guestbook entries</p>
        </div>

        <div className="engagement-card">
          <div className="engagement-icon">
            <GiftIcon />
          </div>
          <h3 className="engagement-title">Gifts Sent</h3>
          <p className="engagement-value">78</p>
          <p className="engagement-subtitle">Guest contributions</p>
        </div>

        <div className="engagement-card">
          <div className="engagement-icon">
            <PlayIcon />
          </div>
          <h3 className="engagement-title">Replay Views</h3>
          <p className="engagement-value">234</p>
          <p className="engagement-subtitle">Archive viewers</p>
        </div>

        <div className="engagement-card">
          <div className="engagement-icon">
            <StarIcon />
          </div>
          <h3 className="engagement-title">Satisfaction</h3>
          <p className="engagement-value">4.8</p>
          <p className="engagement-subtitle">Average rating</p>
        </div>
      </div>

      <style>{`
        .analytics-dashboard {
          padding: 3rem 2.5rem;
          max-width: 1400px;
          margin: 0 auto;
          background: #fafaf9;
        }

        .analytics-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .analytics-title {
          font-family: var(--font-display);
          font-size: 2rem;
          font-weight: 700;
          color: #09090b;
          margin: 0 0 0.5rem 0;
        }

        .analytics-subtitle {
          font-family: var(--font-body);
          font-size: 1rem;
          color: #71717a;
          margin: 0;
        }

        .analytics-controls {
          display: flex;
          gap: 1rem;
        }

        .time-range-select {
          padding: 0.75rem 1.5rem;
          border: 1.5px solid #e7e5e4;
          border-radius: 10px;
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: #52525b;
          background: white;
          cursor: pointer;
          transition: all 200ms ease-out;
        }

        .time-range-select:hover {
          border-color: #b8944d;
          background: rgba(184, 148, 77, 0.02);
        }

        .time-range-select:focus {
          outline: none;
          border-color: #b8944d;
          box-shadow: 0 0 0 3px rgba(184, 148, 77, 0.15);
        }

        /* --- METRICS GRID --- */
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .metric-card {
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          padding: 2rem;
          transition: all 300ms cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          overflow: hidden;
        }

        .metric-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #b8944d 0%, #9f7e3b 100%);
          opacity: 0;
          transition: opacity 300ms ease-out;
        }

        .metric-card:hover {
          border-color: #b8944d;
          box-shadow: 0 8px 24px rgba(184, 148, 77, 0.12);
          transform: translateY(-4px);
        }

        .metric-card:hover::before {
          opacity: 1;
        }

        .metric-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1rem;
        }

        .metric-icon {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .metric-icon svg {
          stroke: white;
          stroke-linecap: round;
          stroke-linejoin: round;
          width: 24px;
          height: 24px;
        }

        .trend-badge {
          font-family: var(--font-heading);
          font-size: 1.5rem;
          font-weight: 700;
          padding: 0.5rem 0.75rem;
          border-radius: 8px;
          background: rgba(184, 148, 77, 0.15);
          color: #b8944d;
        }

        .trend-down {
          background: rgba(220, 38, 38, 0.15);
          color: #dc2626;
        }

        .trend-stable {
          background: rgba(107, 114, 128, 0.15);
          color: #6b7280;
        }

        .metric-label {
          font-family: var(--font-heading);
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #71717a;
          margin: 0 0 0.5rem 0;
          font-weight: 600;
        }

        .metric-value {
          font-family: var(--font-display);
          font-size: 2rem;
          font-weight: 700;
          color: #09090b;
          margin: 0 0 0.5rem 0;
          background: linear-gradient(135deg, #09090b 0%, #52525b 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .metric-change {
          font-family: var(--font-body);
          font-size: 0.85rem;
          color: #71717a;
          margin: 0;
        }

        /* --- CHART SECTION --- */
        .chart-section {
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          padding: 2.5rem;
          margin-bottom: 3rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .chart-header {
          margin-bottom: 2rem;
        }

        .chart-title {
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 700;
          color: #09090b;
          margin: 0 0 0.5rem 0;
        }

        .chart-description {
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: #71717a;
          margin: 0;
        }

        .chart-container {
          display: grid;
          grid-template-columns: 40px 1fr;
          gap: 1rem;
          height: 300px;
        }

        .chart-y-axis {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          text-align: right;
          padding-right: 1rem;
          font-family: var(--font-body);
          font-size: 0.8rem;
          color: #a1a1a1;
        }

        .chart-bars {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 0.75rem;
        }

        .bar-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex: 1;
          gap: 0.5rem;
        }

        .bar-container {
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.02);
          border-radius: 8px 8px 0 0;
          display: flex;
          align-items: flex-end;
          overflow: hidden;
        }

        .bar {
          width: 100%;
          background: linear-gradient(180deg, #b8944d 0%, #9f7e3b 100%);
          border-radius: 8px 8px 0 0;
          min-height: 4px;
          transition: all 200ms ease-out;
        }

        .bar-wrapper:hover .bar {
          opacity: 0.8;
          filter: brightness(1.1);
        }

        .bar-label {
          font-family: var(--font-body);
          font-size: 0.75rem;
          color: #a1a1a1;
          text-align: center;
        }

        /* --- ENGAGEMENT GRID --- */
        .engagement-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }

        .engagement-card {
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          padding: 2rem;
          text-align: center;
          transition: all 300ms ease-out;
        }

        .engagement-card:hover {
          background: white;
          border-color: #b8944d;
          box-shadow: 0 4px 16px rgba(184, 148, 77, 0.12);
          transform: translateY(-3px);
        }

        .engagement-icon {
          width: 56px;
          height: 56px;
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          margin: 0 auto 1rem;
        }

        .engagement-icon svg {
          stroke: white;
          stroke-linecap: round;
          stroke-linejoin: round;
          width: 28px;
          height: 28px;
        }

        .engagement-title {
          font-family: var(--font-heading);
          font-size: 1rem;
          font-weight: 700;
          color: #09090b;
          margin: 0 0 0.5rem 0;
        }

        .engagement-value {
          font-family: var(--font-display);
          font-size: 1.75rem;
          font-weight: 700;
          color: #b8944d;
          margin: 0.5rem 0;
        }

        .engagement-subtitle {
          font-family: var(--font-body);
          font-size: 0.85rem;
          color: #71717a;
          margin: 0;
        }

        @media (max-width: 1024px) {
          .metrics-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .engagement-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .analytics-dashboard {
            padding: 1.5rem;
          }
          .analytics-header {
            flex-direction: column;
          }
          .metrics-grid {
            grid-template-columns: 1fr;
          }
          .engagement-grid {
            grid-template-columns: 1fr;
          }
          .chart-container {
            height: 250px;
          }
        }
      `}</style>
    </div>
  );
}
