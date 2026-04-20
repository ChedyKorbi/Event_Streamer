"use client";

import { useState } from "react";

interface StreamSetting {
  id: string;
  label: string;
  description: string;
  value: string | boolean;
  type: "text" | "select" | "toggle" | "slider";
  options?: Array<{ label: string; value: string }>;
  min?: number;
  max?: number;
}

export function StreamSettingsPanel() {
  const [settings, setSettings] = useState<StreamSetting[]>([
    {
      id: "resolution",
      label: "Video Resolution",
      description: "Higher resolution requires more bandwidth",
      value: "1080p",
      type: "select",
      options: [
        { label: "720p (HD)", value: "720p" },
        { label: "1080p (Full HD)", value: "1080p" },
        { label: "2K", value: "2k" },
        { label: "4K", value: "4k" },
      ],
    },
    {
      id: "bitrate",
      label: "Bitrate",
      description: "Recommended: 5 Mbps for 1080p",
      value: "5",
      type: "slider",
      min: 1,
      max: 25,
    },
    {
      id: "fps",
      label: "Frame Rate",
      description: "24, 30, or 60 frames per second",
      value: "30",
      type: "select",
      options: [
        { label: "24 FPS", value: "24" },
        { label: "30 FPS", value: "30" },
        { label: "60 FPS", value: "60" },
      ],
    },
    {
      id: "adaptive-bitrate",
      label: "Adaptive Bitrate",
      description: "Automatically adjust quality based on connection",
      value: true,
      type: "toggle",
    },
    {
      id: "encoder",
      label: "Encoder",
      description: "Choose hardware or software encoding",
      value: "hardware",
      type: "select",
      options: [
        { label: "Hardware (Recommended)", value: "hardware" },
        { label: "Software", value: "software" },
      ],
    },
    {
      id: "key-frame-interval",
      label: "Keyframe Interval",
      description: "Lower values = better quality, higher latency",
      value: "2",
      type: "select",
      options: [
        { label: "1 second", value: "1" },
        { label: "2 seconds", value: "2" },
        { label: "5 seconds", value: "5" },
      ],
    },
    {
      id: "chat-enabled",
      label: "Enable Live Chat",
      description: "Allow guests to send messages during stream",
      value: true,
      type: "toggle",
    },
    {
      id: "recording",
      label: "Record Stream",
      description: "Save recording for replay and archive",
      value: true,
      type: "toggle",
    },
  ]);

  const handleSettingChange = (id: string, newValue: string | boolean) => {
    setSettings(settings.map((s) => (s.id === id ? { ...s, value: newValue } : s)));
  };

  return (
    <div className="stream-settings-panel">
      {/* Header */}
      <div className="settings-header">
        <div>
          <h1 className="settings-title">Stream Settings</h1>
          <p className="settings-subtitle">Configure advanced streaming parameters</p>
        </div>
      </div>

      {/* Settings Grid */}
      <div className="settings-sections">
        {/* Video Quality Section */}
        <div className="settings-section">
          <div className="section-header">
            <h2 className="section-title">Video Quality</h2>
            <p className="section-description">Optimize streaming resolution and frame rate</p>
          </div>

          <div className="settings-group">
            {settings
              .filter((s) => ["resolution", "bitrate", "fps"].includes(s.id))
              .map((setting) => (
                <div key={setting.id} className="setting-item">
                  <div className="setting-label-area">
                    <label className="setting-label">{setting.label}</label>
                    <p className="setting-description">{setting.description}</p>
                  </div>

                  <div className="setting-control">
                    {setting.type === "select" && (
                      <select
                        value={setting.value as string}
                        onChange={(e) => handleSettingChange(setting.id, e.target.value)}
                        className="setting-select"
                      >
                        {setting.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {setting.type === "slider" && (
                      <div className="slider-wrapper">
                        <input
                          type="range"
                          min={setting.min}
                          max={setting.max}
                          value={setting.value as string}
                          onChange={(e) => handleSettingChange(setting.id, e.target.value)}
                          className="setting-slider"
                        />
                        <span className="slider-value">{setting.value} Mbps</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Encoding Section */}
        <div className="settings-section">
          <div className="section-header">
            <h2 className="section-title">Encoding</h2>
            <p className="section-description">Fine-tune encoder settings for optimal performance</p>
          </div>

          <div className="settings-group">
            {settings
              .filter((s) => ["adaptive-bitrate", "encoder", "key-frame-interval"].includes(s.id))
              .map((setting) => (
                <div key={setting.id} className="setting-item">
                  <div className="setting-label-area">
                    <label className="setting-label">{setting.label}</label>
                    <p className="setting-description">{setting.description}</p>
                  </div>

                  <div className="setting-control">
                    {setting.type === "toggle" && (
                      <label className="toggle-switch">
                        <input
                          type="checkbox"
                          checked={setting.value as boolean}
                          onChange={(e) => handleSettingChange(setting.id, e.target.checked)}
                          className="toggle-input"
                        />
                        <span className="toggle-track"></span>
                      </label>
                    )}

                    {setting.type === "select" && (
                      <select
                        value={setting.value as string}
                        onChange={(e) => handleSettingChange(setting.id, e.target.value)}
                        className="setting-select"
                      >
                        {setting.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Features Section */}
        <div className="settings-section">
          <div className="section-header">
            <h2 className="section-title">Features</h2>
            <p className="section-description">Enable or disable stream features</p>
          </div>

          <div className="settings-group">
            {settings
              .filter((s) => ["chat-enabled", "recording"].includes(s.id))
              .map((setting) => (
                <div key={setting.id} className="setting-item">
                  <div className="setting-label-area">
                    <label className="setting-label">{setting.label}</label>
                    <p className="setting-description">{setting.description}</p>
                  </div>

                  <div className="setting-control">
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={setting.value as boolean}
                        onChange={(e) => handleSettingChange(setting.id, e.target.checked)}
                        className="toggle-input"
                      />
                      <span className="toggle-track"></span>
                    </label>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="settings-actions">
        <button className="btn-secondary">Reset to Defaults</button>
        <button className="btn-primary">Save Changes</button>
      </div>

      <style>{`
        .stream-settings-panel {
          padding: 3rem 2.5rem;
          max-width: 1000px;
          margin: 0 auto;
          background: #fafaf9;
        }

        .settings-header {
          margin-bottom: 3rem;
        }

        .settings-title {
          font-family: var(--font-display);
          font-size: 2rem;
          font-weight: 700;
          color: #09090b;
          margin: 0 0 0.5rem 0;
        }

        .settings-subtitle {
          font-family: var(--font-body);
          font-size: 1rem;
          color: #71717a;
          margin: 0;
        }

        /* --- SETTINGS SECTIONS --- */
        .settings-sections {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .settings-section {
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          padding: 2.5rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .section-header {
          margin-bottom: 2rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid #f5f5f4;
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

        /* --- SETTINGS GROUP --- */
        .settings-group {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .setting-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 2rem;
        }

        .setting-label-area {
          flex: 1;
        }

        .setting-label {
          display: block;
          font-family: var(--font-heading);
          font-size: 1rem;
          font-weight: 600;
          color: #09090b;
          margin: 0 0 0.5rem 0;
        }

        .setting-description {
          font-family: var(--font-body);
          font-size: 0.85rem;
          color: #71717a;
          margin: 0;
        }

        .setting-control {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        /* --- SELECT CONTROL --- */
        .setting-select {
          padding: 0.75rem 1rem;
          border: 1.5px solid #e7e5e4;
          border-radius: 10px;
          font-family: var(--font-body);
          font-size: 0.95rem;
          color: #52525b;
          background: white;
          cursor: pointer;
          transition: all 200ms ease-out;
          min-width: 200px;
        }

        .setting-select:hover {
          border-color: #b8944d;
          background: rgba(184, 148, 77, 0.02);
        }

        .setting-select:focus {
          outline: none;
          border-color: #b8944d;
          box-shadow: 0 0 0 3px rgba(184, 148, 77, 0.15);
        }

        /* --- SLIDER CONTROL --- */
        .slider-wrapper {
          display: flex;
          align-items: center;
          gap: 1rem;
          min-width: 300px;
        }

        .setting-slider {
          flex: 1;
          height: 6px;
          border-radius: 4px;
          background: linear-gradient(90deg, #e7e5e4 0%, #b8944d 100%);
          -webkit-appearance: none;
          appearance: none;
          cursor: pointer;
        }

        .setting-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(184, 148, 77, 0.3);
          transition: all 200ms ease-out;
        }

        .setting-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
          box-shadow: 0 4px 12px rgba(184, 148, 77, 0.4);
        }

        .setting-slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 8px rgba(184, 148, 77, 0.3);
          transition: all 200ms ease-out;
        }

        .slider-value {
          font-family: var(--font-heading);
          font-size: 0.95rem;
          font-weight: 600;
          color: #b8944d;
          min-width: 80px;
        }

        /* --- TOGGLE SWITCH --- */
        .toggle-switch {
          display: inline-flex;
          align-items: center;
          cursor: pointer;
          position: relative;
          width: 52px;
          height: 28px;
        }

        .toggle-input {
          display: none;
        }

        .toggle-track {
          position: absolute;
          width: 100%;
          height: 100%;
          background: #e7e5e4;
          border-radius: 14px;
          transition: background 200ms ease-out;
        }

        .toggle-switch::after {
          content: "";
          position: absolute;
          width: 24px;
          height: 24px;
          background: white;
          border-radius: 50%;
          top: 2px;
          left: 2px;
          transition: left 200ms ease-out;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          z-index: 1;
        }

        .toggle-input:checked + .toggle-track {
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
        }

        .toggle-input:checked ~ ::after {
          left: calc(100% - 26px);
        }

        .toggle-switch:hover .toggle-track {
          box-shadow: 0 0 0 3px rgba(184, 148, 77, 0.1);
        }

        /* --- ACTIONS --- */
        .settings-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
        }

        .btn-primary,
        .btn-secondary {
          padding: 0.85rem 2rem;
          border: none;
          border-radius: 10px;
          font-family: var(--font-heading);
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 200ms ease-out;
        }

        .btn-primary {
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          color: white;
          box-shadow: 0 4px 12px rgba(184, 148, 77, 0.25);
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(184, 148, 77, 0.35);
        }

        .btn-secondary {
          background: white;
          color: #52525b;
          border: 1.5px solid #e7e5e4;
        }

        .btn-secondary:hover {
          border-color: #b8944d;
          color: #b8944d;
          background: rgba(184, 148, 77, 0.05);
        }

        @media (max-width: 768px) {
          .stream-settings-panel {
            padding: 1.5rem;
          }

          .setting-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .setting-control {
            width: 100%;
          }

          .setting-select,
          .slider-wrapper {
            width: 100%;
          }

          .settings-actions {
            flex-direction: column;
          }

          .btn-primary,
          .btn-secondary {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
