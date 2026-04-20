"use client";

import { useEffect, useRef, useState } from "react";

interface WebRTCViewerProps {
  eventSlug: string;
}

export function WebRTCViewer({ eventSlug }: WebRTCViewerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const [connectionState, setConnectionState] = useState<"connecting" | "connected" | "disconnected" | "error">("connecting");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [stats, setStats] = useState({ bitrate: 0, resolution: "" });

  const ICE_SERVERS = {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  };

  useEffect(() => {
    let isActive = true;
    let pollInterval: NodeJS.Timeout | null = null;

    async function connect() {
      try {
        setConnectionState("connecting");
        setErrorMessage(null);

        // Create peer connection
        const pc = new RTCPeerConnection(ICE_SERVERS);
        pcRef.current = pc;

        // Handle incoming stream
        pc.ontrack = (event) => {
          console.log("Viewer received track:", event.track.kind, "streams:", event.streams.length);
          if (videoRef.current && event.streams[0]) {
            console.log("Setting video srcObject");
            videoRef.current.srcObject = event.streams[0];
          }
        };

        // Monitor connection state
        pc.onconnectionstatechange = () => {
          if (!isActive) return;
          
          switch (pc.connectionState) {
            case "connected":
              setConnectionState("connected");
              break;
            case "disconnected":
            case "failed":
              setConnectionState("disconnected");
              break;
          }
        };

        // Collect ICE candidates
        const iceCandidates: RTCIceCandidateInit[] = [];
        pc.onicecandidate = (event) => {
          if (event.candidate) {
            const c = event.candidate;
            console.log("Viewer ICE candidate:", {
              candidate: c.candidate?.slice(0, 50),
              sdpMid: c.sdpMid,
              sdpMLineIndex: c.sdpMLineIndex
            });
            iceCandidates.push({
              candidate: c.candidate,
              sdpMid: c.sdpMid,
              sdpMLineIndex: c.sdpMLineIndex,
            });
          }
        };

        // Poll for offer from broadcaster
        const checkForOffer = async () => {
          try {
            const offerRes = await fetch(`/api/events/${eventSlug}/webrtc?type=offer`);
            const offerData = await offerRes.json();

            if (!offerData.data) return; // No offer yet

            // We have an offer, stop polling
            if (pollInterval) {
              clearInterval(pollInterval);
              pollInterval = null;
            }

            // Set remote description (broadcaster's offer)
            await pc.setRemoteDescription(new RTCSessionDescription(offerData.data));

            // Create answer
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);

            // Wait for ICE gathering
            await new Promise<void>((resolve) => {
              pc.onicegatheringstatechange = () => {
                if (pc.iceGatheringState === "complete") {
                  resolve();
                }
              };
              setTimeout(resolve, 3000);
            });

            // Send answer
            await fetch(`/api/events/${eventSlug}/webrtc`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                type: "answer",
                data: pc.localDescription,
                role: "viewer",
              }),
            });

            // Send ICE candidates
            await fetch(`/api/events/${eventSlug}/webrtc`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                type: "ice_viewer",
                data: iceCandidates,
                role: "viewer",
              }),
            });

            // Poll for broadcaster ICE candidates
            const icePollInterval = setInterval(async () => {
              try {
                const iceRes = await fetch(`/api/events/${eventSlug}/webrtc?type=ice`);
                const iceData = await iceRes.json();
                
                if (iceData.data && Array.isArray(iceData.data)) {
                  iceData.data.forEach((candidate: RTCIceCandidateInit) => {
                    // Log candidate for debugging
                    console.log("ICE candidate:", { sdpMid: candidate.sdpMid, sdpMLineIndex: candidate.sdpMLineIndex, candidate: candidate.candidate?.slice(0, 50) });
                    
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
                console.error("ICE polling error:", err);
              }
            }, 2000);

            (pc as any).icePollInterval = icePollInterval;
          } catch (err) {
            console.error("Offer handling error:", err);
            setConnectionState("error");
            setErrorMessage("Failed to connect to stream");
          }
        };

        // Start polling for offer
        pollInterval = setInterval(checkForOffer, 3000);
        checkForOffer(); // Check immediately
      } catch (err: any) {
        console.error("Connection error:", err);
        setConnectionState("error");
        setErrorMessage(err?.message || "Failed to connect");
      }
    }

    connect();

    // Monitor stats
    const statsInterval = setInterval(async () => {
      if (!pcRef.current) return;
      
      try {
        const stats = await pcRef.current.getStats();
        let bitrate = 0;
        let resolution = "";

        stats.forEach((report) => {
          if (report.type === "inbound-rtp" && report.bytesReceived) {
            bitrate = Math.round((report.bytesReceived * 8) / 1000);
          }
          if (report.type === "track" && report.frameWidth) {
            resolution = `${report.frameWidth}x${report.frameHeight}`;
          }
        });

        setStats({ bitrate, resolution });
      } catch (err) {
        // Ignore stats errors
      }
    }, 5000);

    return () => {
      isActive = false;
      if (pollInterval) clearInterval(pollInterval);
      if ((pcRef.current as any)?.icePollInterval) {
        clearInterval((pcRef.current as any).icePollInterval);
      }
      clearInterval(statsInterval);
      pcRef.current?.close();
    };
  }, [eventSlug]);

  return (
    <div className="webrtc-viewer">
      <div className="viewer-container">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="viewer-video"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            background: '#000'
          }}
        />

        {connectionState !== "connected" && (
          <div className="viewer-overlay">
            {connectionState === "connecting" && (
              <div className="status-box">
                <div className="spinner" />
                <p>Connecting to stream...</p>
                <p className="sub-text">Waiting for broadcaster to start</p>
              </div>
            )}

            {connectionState === "disconnected" && (
              <div className="status-box error">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <p>Stream disconnected</p>
                <p className="sub-text">The broadcaster may have ended the stream</p>
              </div>
            )}

            {connectionState === "error" && (
              <div className="status-box error">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
                <p>Connection failed</p>
                <p className="sub-text">{errorMessage || "Please try refreshing the page"}</p>
              </div>
            )}
          </div>
        )}

        {connectionState === "connected" && stats.resolution && (
          <div className="viewer-stats">
            <span className="quality-badge">{stats.resolution}</span>
            <span className="live-badge">LIVE</span>
          </div>
        )}
      </div>

      <style>{`
        .webrtc-viewer {
          width: 100%;
          height: 100%;
        }

        .viewer-container {
          position: relative;
          width: 100%;
          height: 100%;
          background: #000;
          border-radius: 12px;
          overflow: hidden;
        }

        .viewer-video {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .viewer-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.8);
          color: white;
        }

        .status-box {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .status-box p {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 600;
        }

        .status-box .sub-text {
          font-size: 0.9rem;
          font-weight: 400;
          color: rgba(255, 255, 255, 0.7);
        }

        .status-box.error {
          color: #ef4444;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .viewer-stats {
          position: absolute;
          top: 1rem;
          right: 1rem;
          display: flex;
          gap: 0.5rem;
        }

        .quality-badge,
        .live-badge {
          padding: 0.375rem 0.75rem;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 600;
          background: rgba(0, 0, 0, 0.6);
          color: white;
          backdrop-filter: blur(4px);
        }

        .live-badge {
          background: #dc2626;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}
