"use client";

import { useEffect, useRef, useState } from "react";

interface WebRTCBroadcasterProps {
  eventSlug: string;
  onStreamStart?: () => void;
  onStreamEnd?: () => void;
}

export function WebRTCBroadcaster({ eventSlug, onStreamStart, onStreamEnd }: WebRTCBroadcasterProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({ viewers: 0, bitrate: 0 });

  const ICE_SERVERS = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  };

  async function startStream() {
    try {
      setError(null);

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, frameRate: 30 },
        audio: true,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      // Create peer connection
      const pc = new RTCPeerConnection(ICE_SERVERS);
      pcRef.current = pc;

      // Handle incoming stream
      pc.ontrack = (event) => {
        console.log("Broadcaster received track:", event.track.kind);
      };

      // Add tracks to peer connection
      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream);
        console.log("Broadcaster added track:", track.kind);
      });

      // Collect ICE candidates
      const iceCandidates: RTCIceCandidateInit[] = [];
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          const c = event.candidate;
          console.log("Broadcaster ICE candidate:", {
            candidate: c.candidate?.slice(0, 50),
            sdpMid: c.sdpMid,
            sdpMLineIndex: c.sdpMLineIndex,
            foundation: c.foundation,
            component: c.component,
            protocol: c.protocol,
            priority: c.priority
          });
          iceCandidates.push({
            candidate: c.candidate,
            sdpMid: c.sdpMid,
            sdpMLineIndex: c.sdpMLineIndex,
          });
        }
      };

      // Create offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // Wait for ICE gathering to complete
      await new Promise<void>((resolve) => {
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === "complete") {
            resolve();
          }
        };
        // Timeout after 3 seconds even if ICE isn't complete
        setTimeout(resolve, 3000);
      });

      // Send offer to signaling server
      const response = await fetch(`/api/events/${eventSlug}/webrtc`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "offer",
          data: pc.localDescription,
          role: "broadcaster",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send offer");
      }

      // Send ICE candidates
      await fetch(`/api/events/${eventSlug}/webrtc`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "ice",
          data: iceCandidates,
          role: "broadcaster",
        }),
      });

      // Poll for answer
      const pollInterval = setInterval(async () => {
        try {
          const answerRes = await fetch(`/api/events/${eventSlug}/webrtc?type=answer`);
          const answerData = await answerRes.json();

          if (answerData.data && pc.signalingState !== "stable") {
            await pc.setRemoteDescription(new RTCSessionDescription(answerData.data));
          }

          // Get viewer ICE candidates
          const iceRes = await fetch(`/api/events/${eventSlug}/webrtc?type=ice_viewer`);
          const iceData = await iceRes.json();
          if (iceData.data && Array.isArray(iceData.data)) {
            iceData.data.forEach((candidate: RTCIceCandidateInit) => {
              // Log candidate for debugging
              console.log("Broadcaster ICE candidate:", { sdpMid: candidate.sdpMid, sdpMLineIndex: candidate.sdpMLineIndex, candidate: candidate.candidate?.slice(0, 50) });
              
              // Skip invalid candidates - must have either sdpMid or sdpMLineIndex (0 or higher)
              const hasSdpMid = candidate.sdpMid !== null && candidate.sdpMid !== undefined && candidate.sdpMid !== "";
              const hasMLineIndex = candidate.sdpMLineIndex !== null && candidate.sdpMLineIndex !== undefined && candidate.sdpMLineIndex >= 0;
              
              if (!hasSdpMid && !hasMLineIndex) {
                console.log("Skipping invalid ICE candidate - missing sdpMid and sdpMLineIndex");
                return;
              }
              
              try {
                pc.addIceCandidate(new RTCIceCandidate(candidate));
              } catch (e) {
                console.warn("Failed to add ICE candidate:", e, candidate);
              }
            });
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 2000);

      // Store interval for cleanup
      (pc as any).pollInterval = pollInterval;

      setIsStreaming(true);
      onStreamStart?.();
    } catch (err: any) {
      console.error("Stream start error:", err);
      setError(err?.message || "Failed to start stream");
      stopStream();
    }
  }

  async function stopStream() {
    // Clear polling interval
    if (pcRef.current && (pcRef.current as any).pollInterval) {
      clearInterval((pcRef.current as any).pollInterval);
    }

    // Stop all tracks
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    // Close peer connection
    pcRef.current?.close();
    pcRef.current = null;

    // Clear video
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    // Notify signaling server
    try {
      await fetch(`/api/events/${eventSlug}/webrtc`, { method: "DELETE" });
    } catch (err) {
      console.error("Failed to end stream on server:", err);
    }

    setIsStreaming(false);
    setStats({ viewers: 0, bitrate: 0 });
    onStreamEnd?.();
  }

  // Monitor connection stats
  useEffect(() => {
    if (!isStreaming || !pcRef.current) return;

    const interval = setInterval(async () => {
      try {
        const pc = pcRef.current;
        if (!pc) return;

        const stats = await pc.getStats();
        let viewers = 0;
        let bitrate = 0;

        stats.forEach((report) => {
          if (report.type === "transport") {
            // Count connected transports as viewers
            viewers = 1; // Simplified - in real SFU this would be accurate
          }
          if (report.type === "outbound-rtp" && report.bytesSent) {
            bitrate = Math.round((report.bytesSent * 8) / 1000); // kbps
          }
        });

        setStats({ viewers, bitrate });
      } catch (err) {
        console.error("Stats error:", err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isStreaming]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [eventSlug]);

  return (
    <div className="webrtc-broadcaster">
      <div className="broadcaster-header">
        <h3 className="broadcaster-title">Live Stream Preview</h3>
        <div className="broadcaster-stats">
          {isStreaming && (
            <>
              <span className="stat-badge live">
                <span className="live-dot" /> LIVE
              </span>
              <span className="stat-badge">{stats.viewers} viewer(s)</span>
              <span className="stat-badge">{stats.bitrate} kbps</span>
            </>
          )}
        </div>
      </div>

      <div className="video-container">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="preview-video"
        />

        {!isStreaming && (
          <div className="video-overlay">
            <div className="camera-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
            <p className="overlay-text">Camera preview will appear here</p>
          </div>
        )}
      </div>

      {error && (
        <div className="error-message">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}

      <div className="viewer-limit-notice">
        <div className="viewer-limit-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <p className="viewer-limit-text">
          <strong>Free streaming limit:</strong> Up to 4-6 viewers. Quality may degrade with more viewers.
        </p>
      </div>

      <div className="broadcaster-controls">
        {!isStreaming ? (
          <button className="control-btn start" onClick={startStream} disabled={!!error}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
            </svg>
            Start Streaming
          </button>
        ) : (
          <button className="control-btn stop" onClick={stopStream}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <rect x="9" y="9" width="6" height="6" fill="currentColor" />
            </svg>
            End Stream
          </button>
        )}
      </div>

      {isStreaming && (
        <div className="streaming-info">
          <p className="info-text">
            <strong>Streaming active!</strong> Viewers can watch at:
          </p>
          <code className="watch-url">
            {typeof window !== "undefined" ? `${window.location.origin}/watch/${eventSlug}` : `/watch/${eventSlug}`}
          </code>
        </div>
      )}

      <style>{`
        .webrtc-broadcaster {
          background: white;
          border: 1.5px solid #e7e5e4;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }

        .broadcaster-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1rem;
        }

        .broadcaster-title {
          font-family: var(--font-display);
          font-size: 1.25rem;
          font-weight: 700;
          color: #09090b;
          margin: 0;
        }

        .broadcaster-stats {
          display: flex;
          gap: 0.5rem;
        }

        .stat-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.375rem 0.75rem;
          background: #f5f5f4;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 600;
          color: #52525b;
        }

        .stat-badge.live {
          background: #dc2626;
          color: white;
        }

        .live-dot {
          width: 8px;
          height: 8px;
          background: white;
          border-radius: 50%;
          animation: pulse 1.5s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        .video-container {
          position: relative;
          aspect-ratio: 16 / 9;
          background: #18181b;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 1rem;
        }

        .preview-video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .video-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #71717a;
          gap: 0.75rem;
        }

        .camera-icon {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .overlay-text {
          font-size: 0.9rem;
          margin: 0;
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1rem;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 8px;
          color: #dc2626;
          font-size: 0.9rem;
          margin-bottom: 1rem;
        }

        .viewer-limit-notice {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border: 1px solid #f59e0b;
          border-radius: 8px;
          color: #92400e;
          font-size: 0.85rem;
          margin-bottom: 1rem;
        }

        .viewer-limit-notice .viewer-limit-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .viewer-limit-notice .viewer-limit-text {
          margin: 0;
          line-height: 1.4;
        }

        .broadcaster-controls {
          display: flex;
          gap: 0.75rem;
        }

        .control-btn {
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
          flex: 1;
          justify-content: center;
        }

        .control-btn.start {
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          color: white;
          box-shadow: 0 4px 16px rgba(220, 38, 38, 0.3);
        }

        .control-btn.start:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(220, 38, 38, 0.4);
        }

        .control-btn.start:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .control-btn.stop {
          background: #f5f5f4;
          color: #52525b;
        }

        .control-btn.stop:hover {
          background: #e7e5e4;
          color: #09090b;
        }

        .streaming-info {
          margin-top: 1rem;
          padding: 1rem;
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
          border-radius: 8px;
          border: 1px solid #e7e5e4;
        }

        .info-text {
          margin: 0 0 0.5rem 0;
          font-size: 0.9rem;
          color: #52525b;
        }

        .watch-url {
          display: block;
          padding: 0.75rem;
          background: white;
          border: 1px solid #e7e5e4;
          border-radius: 6px;
          font-family: monospace;
          font-size: 0.85rem;
          color: #b8944d;
          word-break: break-all;
        }
      `}</style>
    </div>
  );
}
