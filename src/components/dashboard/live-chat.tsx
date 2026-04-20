"use client";

import { useEffect, useRef, useState } from "react";

interface GuestMessage {
  id: string;
  name: string;
  text: string;
  createdAt: string;
}

interface LiveChatProps {
  eventSlug: string;
}

export function LiveChat({ eventSlug }: LiveChatProps) {
  const [messages, setMessages] = useState<GuestMessage[]>([]);
  const [viewerCount, setViewerCount] = useState(0);
  const [joinNotifications, setJoinNotifications] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Poll for new messages
  useEffect(() => {
    async function fetchMessages() {
      try {
        const res = await fetch(`/api/events/${eventSlug}/messages`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.messages && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    }

    // Initial fetch
    fetchMessages();

    // Poll every 3 seconds
    pollIntervalRef.current = setInterval(fetchMessages, 3000);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [eventSlug]);

  // Simulate viewer count (in production this would come from WebRTC stats)
  useEffect(() => {
    const interval = setInterval(() => {
      // Poll WebRTC stats for viewer count
      fetch(`/api/events/${eventSlug}/webrtc?type=stats`)
        .then(res => res.json())
        .then(data => {
          if (data.viewerCount !== undefined) {
            setViewerCount(data.viewerCount);
          }
        })
        .catch(() => {});
    }, 5000);

    return () => clearInterval(interval);
  }, [eventSlug]);

  // Add join notification
  const addJoinNotification = (name: string) => {
    setJoinNotifications(prev => [...prev.slice(-4), `${name} joined`]);
    setTimeout(() => {
      setJoinNotifications(prev => prev.filter(n => n !== `${name} joined`));
    }, 3000);
  };

  return (
    <div className="live-chat">
      <header className="live-chat-header">
        <div className="live-chat-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
          <span>Live Chat</span>
        </div>
        <div className="live-chat-stats">
          <span className="viewer-badge">
            <span className="viewer-dot" />
            {viewerCount} viewer{viewerCount !== 1 ? 's' : ''}
          </span>
        </div>
      </header>

      {/* Join notifications */}
      {joinNotifications.length > 0 && (
        <div className="join-notifications">
          {joinNotifications.map((notification, i) => (
            <div key={i} className="join-notification">
              {notification}
            </div>
          ))}
        </div>
      )}

      {/* Messages */}
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="messages-empty">
            <p>No messages yet</p>
            <p className="messages-hint">Guest messages will appear here</p>
          </div>
        ) : (
          <div className="messages-list">
            {[...messages].reverse().map((message) => (
              <div key={message.id} className="message-item">
                <div className="message-avatar">{message.name.charAt(0).toUpperCase()}</div>
                <div className="message-content">
                  <div className="message-header">
                    <span className="message-author">{message.name}</span>
                    <time className="message-time">
                      {new Intl.DateTimeFormat("en", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(message.createdAt))}
                    </time>
                  </div>
                  <p className="message-text">{message.text}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <style>{`
        .live-chat {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: white;
          border-radius: 12px;
          border: 1px solid #e7e5e4;
          overflow: hidden;
        }

        .live-chat-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid #e7e5e4;
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
        }

        .live-chat-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: var(--font-display);
          font-weight: 600;
          color: #18181b;
        }

        .live-chat-title svg {
          color: #b8944d;
        }

        .live-chat-stats {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .viewer-badge {
          display: flex;
          align-items: center;
          gap: 0.375rem;
          font-size: 0.875rem;
          color: #71717a;
        }

        .viewer-dot {
          width: 6px;
          height: 6px;
          background: #22c55e;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .join-notifications {
          position: absolute;
          top: 60px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          z-index: 10;
          pointer-events: none;
        }

        .join-notification {
          background: linear-gradient(135deg, #d4b97a 0%, #b8944d 100%);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 999px;
          font-size: 0.875rem;
          font-weight: 500;
          animation: slideDown 0.3s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .messages-container {
          flex: 1;
          overflow-y: auto;
          padding: 1rem;
        }

        .messages-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: #a1a1aa;
          text-align: center;
        }

        .messages-empty p {
          margin: 0;
        }

        .messages-hint {
          font-size: 0.875rem;
          margin-top: 0.25rem;
        }

        .messages-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .message-item {
          display: flex;
          gap: 0.75rem;
          padding: 0.75rem;
          border-radius: 8px;
          background: #fafaf9;
          transition: background 150ms ease;
        }

        .message-item:hover {
          background: #f5f5f4;
        }

        .message-avatar {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #d4b97a 0%, #b8944d 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          font-weight: 600;
          color: white;
          flex-shrink: 0;
        }

        .message-content {
          flex: 1;
          min-width: 0;
        }

        .message-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 0.25rem;
        }

        .message-author {
          font-weight: 600;
          font-size: 0.875rem;
          color: #18181b;
        }

        .message-time {
          font-size: 0.75rem;
          color: #a1a1aa;
        }

        .message-text {
          margin: 0;
          font-size: 0.875rem;
          color: #52525b;
          line-height: 1.4;
          word-wrap: break-word;
        }
      `}</style>
    </div>
  );
}
