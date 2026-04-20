"use client";

import Image from "next/image";
import QRCode from "qrcode";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

import { useUploadThing } from "@/lib/uploadthing-client";
import { CoverImageUpload } from "@/components/ui/image-upload";

type Step = 1 | 2 | 3 | "success";

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface EventFormData {
  eventName: string;
  eventType: "wedding" | "graduation" | "party" | "other";
  eventTypeCustom: string;
  eventDate: string;
  eventTime: string;
  durationMinutes: number;
  maxAttendees: number;
  coverImage: File | null;
}

const EVENT_TYPES = [
  { id: "wedding", label: "Wedding" },
  { id: "graduation", label: "Graduation" },
  { id: "party", label: "Party" },
  { id: "other", label: "Custom" },
];

function createSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

function combineDateAndTime(date: string, time: string): string {
  if (!date || !time) {
    return new Date().toISOString();
  }

  return new Date(`${date}T${time}:00`).toISOString();
}

export function CreateEventModal({ isOpen, onClose }: CreateEventModalProps) {
  const [step, setStep] = useState<Step>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [formData, setFormData] = useState<EventFormData>({
    eventName: "",
    eventType: "wedding",
    eventTypeCustom: "",
    eventDate: "",
    eventTime: "",
    durationMinutes: 120,
    maxAttendees: 100,
    coverImage: null,
  });
  const [createdEventSlug, setCreatedEventSlug] = useState<string>("");
  const [createdInviteLink, setCreatedInviteLink] = useState<string>("");
  const [createdPin, setCreatedPin] = useState<string>("");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);
  const confettiRef = useRef<HTMLDivElement>(null);

  // UploadThing hook for cover image upload
  const { startUpload, isUploading: isUploadingCover } = useUploadThing("eventCoverUploader", {
    onClientUploadComplete: (res: Array<{ url: string }>) => {
      if (res && res[0]) {
        setCoverImageUrl(res[0].url);
      }
    },
    onUploadError: (err: Error) => {
      setCoverUploadError(err.message || "Failed to upload cover image");
    },
  });

  // Handle cover image selection
  const handleCoverImageSelect = useCallback(async (file: File) => {
    setFormData((prev) => ({ ...prev, coverImage: file }));
    setCoverUploadError(null);
    
    // Upload to UploadThing
    try {
      await startUpload([file]);
    } catch (err) {
      setCoverUploadError("Failed to start cover image upload");
    }
  }, [startUpload]);

  // Handle cover image removal
  const handleCoverImageRemove = useCallback(() => {
    setFormData((prev) => ({ ...prev, coverImage: null }));
    setCoverImageUrl(null);
    setCoverUploadError(null);
  }, []);

  useEffect(() => {
    if (!createdInviteLink) {
      
      return;
    }

    void QRCode.toDataURL(createdInviteLink, {
      width: 280,
      margin: 1,
      color: {
        dark: "#111113",
        light: "#FAFAF9",
      },
    }).then((qr) => setQrDataUrl(qr));
  }, [createdInviteLink]);

  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => {
        setStep(1);
        setCompletedSteps([]);
        setFormData({
          eventName: "",
          eventType: "wedding",
          eventTypeCustom: "",
          eventDate: "",
          eventTime: "",
          durationMinutes: 120,
          maxAttendees: 100,
          coverImage: null,
        });
        setCreatedPin("");
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  function updateFormData<K extends keyof EventFormData>(
    key: K,
    value: EventFormData[K]
  ): void {
    setFormData((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function triggerConfetti(): void {
    if (!confettiRef.current) return;

    const confetti = confettiRef.current;
    confetti.innerHTML = "";

    for (let i = 0; i < 50; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = `hsl(${Math.random() * 60 + 310}, 70%, 60%)`;
      piece.style.animationDelay = `${Math.random() * 0.3}s`;
      confetti.appendChild(piece);
    }
  }

  function handleNextStep(): void {
    if (step === 1) {
      if (!formData.eventName.trim()) return;
      setCompletedSteps([...new Set([...completedSteps, 1])]);
      setStep(2);
    } else if (step === 2) {
      if (!formData.eventDate || !formData.eventTime) return;
      setCompletedSteps([...new Set([...completedSteps, 2])]);
      setStep(3);
    }
  }

  async function handleCreateEvent(eventForm: FormEvent<HTMLFormElement>): Promise<void> {
    eventForm.preventDefault();

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: formData.eventName,
          eventType: formData.eventType === "other" ? formData.eventTypeCustom : formData.eventType,
          startsAtISO: `${formData.eventDate}T${formData.eventTime}:00.000Z`,
          durationMinutes: formData.durationMinutes,
          maxAttendees: formData.maxAttendees,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create event");
      }

      const data = await response.json();
      
      // Save cover image URL if we have one
      if (coverImageUrl && data.event?.slug) {
        try {
          const coverResponse = await fetch(`/api/events/${data.event.slug}/cover-image`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ coverImageUrl }),
          });

          if (!coverResponse.ok) {
            const coverError = await coverResponse.json();
            console.warn("Cover image save failed:", coverError.error);
            // Don't fail the whole creation if cover save fails
          }
        } catch (coverErr) {
          console.warn("Error saving cover image:", coverErr);
          // Don't fail the whole creation if cover save fails
        }
      }
      
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const invitationLink = `${origin}/watch/${data.event.slug}`;

      setCreatedEventSlug(data.event.slug);
      setCreatedInviteLink(invitationLink);
      setCreatedPin(data.eventPin || "");
      setCompletedSteps([...new Set([...completedSteps, 3])]);
      setStep("success");

      setTimeout(() => triggerConfetti(), 100);
    } catch (error) {
      console.error("Error creating event:", error);
      alert("Failed to create event. Please try again.");
    }
  }

  async function copyInviteLink(): Promise<void> {
    if (!createdInviteLink) return;

    try {
      await navigator.clipboard.writeText(createdInviteLink);
    } catch {
      console.error("Copy failed");
    }
  }

  if (!isOpen) return null;

  return (
    <div className="create-event-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="create-event-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-event-title"
      >
        {/* Premium Progress Indicator */}
        {step !== "success" && (
          <div className="modal-progress-section">
            <div className="progress-track">
              {[1, 2, 3].map((stepNum, idx) => (
                <div key={stepNum} className="progress-item">
                  <div className="progress-node-wrapper">
                    <button
                      className={`progress-node ${step >= stepNum ? "active" : ""} ${
                        completedSteps.includes(stepNum) ? "completed" : ""
                      } ${step === stepNum ? "current" : ""}`}
                      type="button"
                      onClick={() => {
                        if (stepNum < step) setStep(stepNum as Step);
                      }}
                      aria-label={`Step ${stepNum}`}
                    >
                      {completedSteps.includes(stepNum) ? (
                        <svg
                          className="progress-checkmark"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                        >
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                      ) : (
                        <span className="progress-number">{stepNum}</span>
                      )}
                    </button>
                    <span className="progress-label-text">
                      {stepNum === 1 ? "Event Details" : stepNum === 2 ? "Schedule" : "Confirm"}
                    </span>
                  </div>
                  {idx < 2 && <div className="progress-connector" />}
                </div>
              ))}
            </div>
            <div className="progress-divider" />
          </div>
        )}

        {/* Step 1: Event Details */}
        {step === 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleNextStep();
            }}
            className="step-content"
          >
            <h2 id="create-event-title" className="modal-title">
              Create Your Event
            </h2>
            <p className="modal-subtitle">Tell us about your celebration</p>

            <div className="form-section">
              <label className="form-label">
                Event Name
                <input
                  type="text"
                  value={formData.eventName}
                  onChange={(e) => updateFormData("eventName", e.target.value)}
                  placeholder="e.g., Sarah & Michael's Wedding"
                  className="form-input"
                  required
                  autoFocus
                />
              </label>
            </div>

            <div className="form-section">
              <label className="form-label">Event Type</label>
              <div className="event-type-grid">
                {EVENT_TYPES.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    className={`event-type-card ${
                      formData.eventType === type.id ? "selected" : ""
                    }`}
                    onClick={() => updateFormData("eventType", type.id as EventFormData["eventType"])}
                  >
                    <span className="event-type-name">{type.label}</span>
                  </button>
                ))}
              </div>

              {formData.eventType === "other" && (
                <input
                  type="text"
                  value={formData.eventTypeCustom}
                  onChange={(e) => updateFormData("eventTypeCustom", e.target.value)}
                  placeholder="e.g., Baby Shower"
                  className="form-input"
                  style={{ marginTop: "1rem" }}
                />
              )}
            </div>

            {/* Cover Image Upload */}
            <div className="form-section cover-image-section">
              <label className="form-label">Event Cover Image (Optional)</label>
              <CoverImageUpload
                currentImageUrl={coverImageUrl}
                onImageSelect={handleCoverImageSelect}
                onImageRemove={handleCoverImageRemove}
                isUploading={isUploadingCover}
                error={coverUploadError}
              />
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!formData.eventName.trim()}
              >
                Continue
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Schedule & Capacity */}
        {step === 2 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleNextStep();
            }}
            className="step-content"
          >
            <h2 className="modal-title">Event Schedule</h2>
            <p className="modal-subtitle">When and how long is your event?</p>

            <div className="form-grid">
              <label className="form-label">
                Date
                <input
                  type="date"
                  value={formData.eventDate}
                  onChange={(e) => updateFormData("eventDate", e.target.value)}
                  className="form-input"
                  required
                />
              </label>

              <label className="form-label">
                Time
                <input
                  type="time"
                  value={formData.eventTime}
                  onChange={(e) => updateFormData("eventTime", e.target.value)}
                  className="form-input"
                  required
                />
              </label>

              <label className="form-label">
                Duration (minutes)
                <input
                  type="number"
                  min={15}
                  max={720}
                  value={formData.durationMinutes}
                  onChange={(e) =>
                    updateFormData(
                      "durationMinutes",
                      Math.max(15, Number(e.target.value || 15))
                    )
                  }
                  className="form-input"
                />
              </label>

              <label className="form-label">
                Expected Attendees
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={formData.maxAttendees}
                  onChange={(e) =>
                    updateFormData(
                      "maxAttendees",
                      Math.max(1, Number(e.target.value || 1))
                    )
                  }
                  className="form-input"
                />
              </label>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setStep(1)}>
                Back
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!formData.eventDate || !formData.eventTime}
              >
                Review
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Validation & Confirmation */}
        {step === 3 && (
          <form onSubmit={handleCreateEvent} className="step-content">
            <h2 className="modal-title">Confirm Event Details</h2>
            <p className="modal-subtitle">Review before creating</p>

            <div className="confirmation-card">
              <div className="confirmation-item">
                <span className="confirmation-label">Event</span>
                <span className="confirmation-value">{formData.eventName}</span>
              </div>
              <div className="confirmation-item">
                <span className="confirmation-label">Type</span>
                <span className="confirmation-value">
                  {formData.eventType === "other"
                    ? formData.eventTypeCustom
                    : formData.eventType.charAt(0).toUpperCase() + formData.eventType.slice(1)}
                </span>
              </div>
              <div className="confirmation-item">
                <span className="confirmation-label">Date & Time</span>
                <span className="confirmation-value">
                  {new Date(combineDateAndTime(formData.eventDate, formData.eventTime)).toLocaleString()}
                </span>
              </div>
              <div className="confirmation-item">
                <span className="confirmation-label">Duration</span>
                <span className="confirmation-value">{formData.durationMinutes} minutes</span>
              </div>
              <div className="confirmation-item">
                <span className="confirmation-label">Expected Guests</span>
                <span className="confirmation-value">{formData.maxAttendees} people</span>
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}>
                Back
              </button>
              <button type="submit" className="btn btn-primary">
                Create Event
              </button>
            </div>
          </form>
        )}

        {/* Success State */}
        {step === "success" && (
          <div className="step-content success-content">
            <div className="success-header">
              <div className="success-icon">✨</div>
              <h2 className="modal-title">Event Created</h2>
              <p className="modal-subtitle">Your event is live. Share the link below.</p>
            </div>

            <div className="success-grid">
              <div className="success-link-box">
                <h3 className="section-title">Invitation Link</h3>
                <code className="invite-code">{createdInviteLink}</code>
                <p className="section-desc">Share this link like Canva or Google Drive. Anyone with the link can join.</p>
                <div className="success-actions">
                  <button className="btn btn-primary" onClick={copyInviteLink}>
                    Copy Link
                  </button>
                  <a
                    className="btn btn-ghost"
                    href={createdInviteLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Preview
                  </a>
                </div>
              </div>

              <div className="success-qr-box">
                <h3 className="section-title">QR Code</h3>
                {qrDataUrl && (
                  <>
                    <div className="qr-container">
                      <Image
                        src={qrDataUrl}
                        alt="Event invitation QR code"
                        width={260}
                        height={260}
                        priority
                      />
                    </div>
                    <a
                      className="btn btn-ghost"
                      href={qrDataUrl}
                      download={`${createdEventSlug}-invite-qr.png`}
                    >
                      Download QR
                    </a>
                  </>
                )}
              </div>
            </div>

            {createdPin && (
              <div className="success-pin-box">
                <div className="pin-header">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b8944d" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span className="pin-label">Event Access PIN</span>
                </div>
                <div className="pin-display">
                  <span className="pin-code">{createdPin}</span>
                  <button 
                    className="btn btn-sm"
                    onClick={() => navigator.clipboard.writeText(createdPin)}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '6px', verticalAlign: 'middle' }}>
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    Copy
                  </button>
                </div>
                <p className="pin-desc">Share this PIN with your guests. They'll need it to access your event.</p>
              </div>
            )}

            <div className="success-footer">
              <button className="btn btn-primary" onClick={onClose}>
                Done
              </button>
            </div>

            <div ref={confettiRef} className="confetti-container" aria-hidden="true" />
          </div>
        )}
      </div>

      <style>{`
        .create-event-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 300;
          display: grid;
          place-items: center;
          padding: 1rem;
          background: rgba(9, 9, 11, 0.7);
          backdrop-filter: blur(12px);
          animation: fade-in 250ms ease-out;
        }

        .create-event-modal {
          width: min(780px, 100%);
          max-height: min(90vh, 900px);
          overflow-y: auto;
          background: linear-gradient(135deg, #ffffff 0%, #faf9f7 100%);
          border: 1px solid rgba(0, 0, 0, 0.06);
          border-radius: 28px;
          box-shadow: 0 25px 100px rgba(0, 0, 0, 0.4);
          padding: 3rem;
          animation: slide-up 350ms cubic-bezier(0.16, 1, 0.3, 1);
          font-family: "Jost", system-ui, sans-serif;
        }

        .modal-progress-section {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          margin-bottom: 3rem;
        }

        .progress-track {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          width: 100%;
        }

        .progress-item {
          display: flex;
          align-items: flex-start;
          flex: 1;
        }

        .progress-item:last-child {
          flex: unset;
        }

        .progress-node-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          width: 80px;
        }

        .progress-item:first-child .progress-node-wrapper {
          align-items: flex-start;
          text-align: left;
        }
        
        .progress-item:last-child .progress-node-wrapper {
          align-items: flex-end;
          text-align: right;
        }

        .progress-label-text {
          font-family: "Jost", sans-serif;
          font-size: 0.85rem;
          font-weight: 600;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          text-align: center;
          white-space: nowrap;
        }

        .progress-node.active + .progress-label-text {
          color: #b8944d;
        }

        .progress-node.completed + .progress-label-text {
          color: #16a34a;
        }

        .progress-node {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          border: 2.5px solid #e5e7eb;
          background: white;
          color: #9ca3af;
          font-weight: 700;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 300ms cubic-bezier(0.16, 1, 0.3, 1);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          flex-shrink: 0;
          font-family: "Jost", sans-serif;
        }

        .progress-node.active {
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          border-color: #b8944d;
          color: white;
          box-shadow: 0 8px 24px rgba(184, 148, 77, 0.35);
        }

        .progress-node.completed {
          background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
          border-color: #16a34a;
          color: white;
          box-shadow: 0 8px 24px rgba(22, 163, 74, 0.3);
        }

        .progress-node.current {
          transform: scale(1.15);
          box-shadow: 0 12px 32px rgba(184, 148, 77, 0.45);
        }

        .progress-number {
          font-family: "Jost", sans-serif;
        }

        .progress-checkmark {
          width: 24px;
          height: 24px;
        }

        .progress-connector {
          flex: 1;
          height: 2.5px;
          background: #e5e7eb;
          margin-top: 27px; /* Align to center of 56px node */
          z-index: 0;
          margin-left: -5px;
          margin-right: -5px;
        }

        .progress-item:nth-child(1) .progress-connector {
            background: linear-gradient(90deg, #16a34a 0%, #e5e7eb 50%);
        }
        
        .progress-item:nth-child(2) .progress-connector {
            background: #e5e7eb;
        }

        .progress-labels {
          display: none; /* Removed old labels div as they are now per-node */
        }
          margin: 0 -8px;
          transition: background 300ms ease-out;
        }

        .progress-item:has(.progress-node.active) ~ .progress-item .progress-connector {
          background: linear-gradient(90deg, #b8944d 0%, #e5e7eb 100%);
        }

        .progress-labels {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: #6b7280;
          font-weight: 600;
          font-family: "Jost", sans-serif;
        }

        .progress-divider {
          height: 1px;
          background: linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.08) 50%, rgba(0, 0, 0, 0) 100%);
          margin-top: 1.5rem;
        }

        .step-content {
          display: flex;
          flex-direction: column;
          gap: 1.75rem;
          animation: fade-in 300ms ease-out;
          font-family: "Jost", sans-serif;
        }

        .modal-title {
          margin: 0;
          font-family: "Jost", sans-serif;
          font-size: 2.2rem;
          font-weight: 700;
          color: #09090b;
          line-height: 1.15;
          letter-spacing: -0.02em;
        }

        .modal-subtitle {
          margin: 0;
          font-family: "Jost", sans-serif;
          font-size: 1.05rem;
          color: #6b7280;
          line-height: 1.6;
          font-weight: 400;
        }

        .form-section {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }

        .form-label {
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
          font-family: "Jost", sans-serif;
          font-size: 0.95rem;
          font-weight: 600;
          color: #1f2937;
          letter-spacing: -0.01em;
        }

        .form-input,
        .form-label select {
          border: 1.5px solid #e5e7eb;
          border-radius: 12px;
          background: white;
          padding: 0.95rem 1.25rem;
          font-family: "Jost", sans-serif;
          font-size: 1rem;
          color: #09090b;
          transition: all 200ms cubic-bezier(0.16, 1, 0.3, 1);
          font-weight: 500;
        }

        .form-input:focus,
        .form-label select:focus {
          outline: none;
          border-color: #b8944d;
          box-shadow: 0 0 0 4px rgba(184, 148, 77, 0.12);
        }

        .form-input::placeholder {
          color: #d1d5db;
          font-weight: 400;
        }

        .event-type-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        .event-type-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          padding: 1.25rem;
          border: 2px solid #e5e7eb;
          border-radius: 14px;
          background: white;
          cursor: pointer;
          transition: all 250ms cubic-bezier(0.16, 1, 0.3, 1);
          font-family: "Jost", sans-serif;
          font-weight: 600;
          font-size: 0.95rem;
        }

        .event-type-card:hover {
          border-color: #b8944d;
          background: rgba(184, 148, 77, 0.04);
          transform: translateY(-2px);
        }

        .event-type-card.selected {
          border-color: #b8944d;
          background: linear-gradient(135deg, rgba(184, 148, 77, 0.12), rgba(184, 148, 77, 0.06));
          box-shadow: 0 8px 20px rgba(184, 148, 77, 0.25);
        }

        .event-type-name {
          color: #6b7280;
          font-weight: 600;
        }

        .event-type-card.selected .event-type-name {
          color: #b8944d;
          font-weight: 700;
        }

        .confirmation-card {
          background: linear-gradient(135deg, rgba(184, 148, 77, 0.08), rgba(184, 148, 77, 0.04));
          border: 1.5px solid rgba(184, 148, 77, 0.2);
          border-radius: 14px;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          font-family: "Jost", sans-serif;
        }

        .confirmation-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          padding-bottom: 1.25rem;
          border-bottom: 1px solid rgba(184, 148, 77, 0.15);
        }

        .confirmation-item:last-child {
          padding-bottom: 0;
          border-bottom: none;
        }

        .confirmation-label {
          font-family: "Jost", sans-serif;
          font-size: 0.85rem;
          font-weight: 700;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .confirmation-value {
          font-family: "Jost", sans-serif;
          font-size: 1.05rem;
          font-weight: 600;
          color: #09090b;
          text-align: right;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          margin-top: 0.5rem;
        }

        .btn {
          flex: 1;
          padding: 1rem 1.75rem;
          border: none;
          border-radius: 12px;
          font-family: "Jost", sans-serif;
          font-size: 1rem;
          font-weight: 700;
          letter-spacing: -0.01em;
          cursor: pointer;
          transition: all 200ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .btn-primary {
          background: linear-gradient(135deg, #b8944d 0%, #9f7e3b 100%);
          color: white;
          box-shadow: 0 8px 20px rgba(184, 148, 77, 0.3);
        }

        .btn-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 32px rgba(184, 148, 77, 0.4);
        }

        .btn-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .btn-ghost {
          background: transparent;
          color: #6b7280;
          border: 1.5px solid #e5e7eb;
          font-weight: 600;
        }

        .btn-ghost:hover {
          background: #fafaf9;
          border-color: #b8944d;
          color: #09090b;
          transform: translateY(-2px);
        }

        .success-content {
          text-align: center;
        }

        .success-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.25rem;
          margin-bottom: 2.5rem;
        }

        .success-icon {
          font-size: 4rem;
          animation: bounce 700ms cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .success-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
          margin-bottom: 2.5rem;
        }

        .success-link-box,
        .success-qr-box {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          background: #fafaf9;
          border: 1.5px solid #e5e7eb;
          border-radius: 14px;
          padding: 2rem;
          text-align: left;
          font-family: "Jost", sans-serif;
        }

        .section-title {
          margin: 0;
          font-family: "Jost", sans-serif;
          font-size: 1.1rem;
          font-weight: 700;
          color: #09090b;
          letter-spacing: -0.01em;
        }

        .section-desc {
          margin: 0;
          font-family: "Jost", sans-serif;
          font-size: 0.9rem;
          color: #6b7280;
          line-height: 1.6;
          font-weight: 400;
        }

        .invite-code {
          display: block;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 1rem;
          font-family: "Menlo", monospace;
          font-size: 0.85rem;
          color: #111113;
          word-break: break-all;
          margin: 0.5rem 0;
          font-weight: 500;
        }

        .qr-container {
          display: flex;
          justify-content: center;
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 1.5rem;
        }

        .qr-container img {
          width: 260px;
          height: 260px;
        }

        .success-actions {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .success-actions .btn {
          flex: 1;
        }

        .success-pin-box {
          background: linear-gradient(135deg, #fafaf9 0%, #f5f5f4 100%);
          border: 1px solid #e7e5e4;
          border-radius: 16px;
          padding: 1.5rem 2rem;
          margin: 0 2rem 2rem;
          text-align: center;
          position: relative;
          overflow: hidden;
        }

        .success-pin-box::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #b8944d 0%, #d4b97a 100%);
        }

        .pin-display {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          margin: 1.25rem 0;
        }

        .pin-code {
          font-family: "SF Mono", "Menlo", monospace;
          font-size: 2.5rem;
          font-weight: 600;
          color: #1c1917;
          letter-spacing: 0.15em;
          background: white;
          padding: 1rem 1.75rem;
          border-radius: 12px;
          border: 2px solid #b8944d;
          box-shadow: 0 4px 12px rgba(184, 148, 77, 0.15);
        }

        .btn-sm {
          padding: 0.75rem 1.25rem;
          font-size: 0.875rem;
          border: 1.5px solid #e7e5e4;
          background: white;
          color: #57534e;
          font-weight: 600;
          border-radius: 10px;
          transition: all 200ms ease;
        }

        .btn-sm:hover {
          border-color: #b8944d;
          color: #b8944d;
          background: #fafaf9;
        }

        .pin-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .pin-label {
          font-family: "Jost", sans-serif;
          font-size: 0.875rem;
          font-weight: 600;
          color: #78716c;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .pin-desc {
          font-family: "Jost", sans-serif;
          font-size: 0.9rem;
          color: #78716c;
          margin: 0;
          line-height: 1.5;
        }

        .success-footer {
          margin-top: 2rem;
        }

        .success-footer .btn {
          width: 100%;
        }

        .confetti-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 299;
        }

        .confetti-piece {
          position: fixed;
          width: 10px;
          height: 10px;
          pointer-events: none;
          animation: confetti-fall 2500ms ease-out forwards;
        }

        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(50px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce {
          0% {
            transform: scale(0.3) translateY(-50px);
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            transform: scale(1);
          }
        }

        @keyframes confetti-fall {
          to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }

        @media (max-width: 768px) {
          .create-event-modal {
            padding: 2rem;
            border-radius: 24px;
          }

          .progress-track {
            gap: 0;
          }

          .progress-node {
            width: 48px;
            height: 48px;
            font-size: 1rem;
          }

          .event-type-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .success-grid {
            grid-template-columns: 1fr;
          }

          .modal-title {
            font-size: 1.8rem;
          }

          .progress-labels {
            font-size: 0.7rem;
          }

          .confirmation-card {
            padding: 1.5rem;
          }

          .success-link-box,
          .success-qr-box {
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
}
