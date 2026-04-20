"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 1) return { score, label: "Weak", color: "var(--color-error)" };
  if (score <= 2) return { score, label: "Fair", color: "var(--color-warning)" };
  if (score <= 3) return { score, label: "Good", color: "var(--color-gold)" };
  return { score, label: "Strong", color: "var(--color-success)" };
}

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = getPasswordStrength(password);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (!acceptTerms) {
      setError("Please accept the terms and conditions.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to create account.");
        setIsSubmitting(false);
        return;
      }

      // Success - redirect to dashboard
      router.push("/dashboard");
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      {/* Left: Visual */}
      <div className="auth-page__visual">
        <div className="auth-page__visual-content">
          <svg width="40" height="40" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="url(#signup-logo-grad)" />
            <path d="M9 12L16 22L23 12" stroke="#09090B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <defs>
              <linearGradient id="signup-logo-grad" x1="0" y1="0" x2="32" y2="32">
                <stop stopColor="#D4B97A" />
                <stop offset="1" stopColor="#B8944D" />
              </linearGradient>
            </defs>
          </svg>
          <h2 className="display-md" style={{ maxWidth: 380, color: "var(--color-black)" }}>
            Start streaming your moments that&nbsp;matter
          </h2>
          <p className="body-md" style={{ maxWidth: 340, color: "var(--color-text-secondary)" }}>
            Join thousands of organisers who trust Virtual Guest to connect their loved ones.
          </p>

          <div className="signup-trust">
            <div className="signup-trust__item">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13.5 4.5L6 12L2.5 8.5" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span>Free to start</span>
            </div>
            <div className="signup-trust__item">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13.5 4.5L6 12L2.5 8.5" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span>No credit card</span>
            </div>
            <div className="signup-trust__item">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13.5 4.5L6 12L2.5 8.5" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span>Cancel anytime</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Form */}
      <div className="auth-page__form-side">
        <div className="auth-page__form-container">
          <div className="auth-page__form-header">
            <h1 className="display-sm">Create Account</h1>
            <p className="body-sm">
              Set up your organiser account to start streaming your events.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-form__field">
              <label htmlFor="signup-name" className="label">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                className="input input-lg"
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="signup-email" className="label">
                Email Address
              </label>
              <input
                id="signup-email"
                type="email"
                className="input input-lg"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-form__field">
              <label htmlFor="signup-password" className="label">
                Password
              </label>
              <div className="auth-form__password-wrap">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  className="input input-lg"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  className="auth-form__toggle-pw"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" strokeLinecap="round" strokeLinejoin="round" /><line x1="1" y1="1" x2="23" y2="23" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeLinecap="round" strokeLinejoin="round" /><circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </div>
              {password.length > 0 && (
                <div className="password-strength">
                  <div className="password-strength__bar">
                    <div
                      className="password-strength__fill"
                      style={{
                        width: `${(strength.score / 5) * 100}%`,
                        background: strength.color,
                      }}
                    />
                  </div>
                  <span className="password-strength__label" style={{ color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            <div className="auth-form__field">
              <label htmlFor="signup-confirm" className="label">
                Confirm Password
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? "text" : "password"}
                className="input input-lg"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <label className="auth-form__checkbox">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
              />
              <span>
                I agree to the{" "}
                <Link href="#" className="auth-form__switch-link">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="#" className="auth-form__switch-link">
                  Privacy Policy
                </Link>
              </span>
            </label>

            {error && (
              <p className="auth-form__error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: "100%", justifyContent: "center" }}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="auth-form__spinner" />
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="auth-form__divider">
            <span>or</span>
          </div>

          <p className="auth-form__switch">
            Already have an account?{" "}
            <Link href="/login" className="auth-form__switch-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: var(--color-surface);
        }

        .auth-page__visual {
          position: relative;
          background: radial-gradient(circle at 30% 30%, var(--color-gold-glow) 0%, transparent 60%),
                      var(--color-surface-hover);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          border-right: 1px solid var(--color-border);
        }

        .auth-page__visual::before {
          content: '';
          position: absolute;
          bottom: 20%;
          right: 20%;
          width: 400px;
          height: 400px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(201, 169, 110, 0.15) 0%, transparent 60%);
          filter: blur(80px);
          pointer-events: none;
        }

        .auth-page__visual-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
          padding: var(--space-8);
          max-width: 440px;
        }

        .signup-trust {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
          margin-top: var(--space-4);
        }

        .signup-trust__item {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: var(--text-sm);
          color: var(--color-text-muted);
        }

        .auth-page__form-side {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-8);
          background: var(--color-surface);
          overflow-y: auto;
        }

        .auth-page__form-container {
          width: min(440px, 100%);
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
        }

        .auth-page__form-header {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-5);
        }

        .auth-form__field {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .auth-form__password-wrap {
          position: relative;
        }

        .auth-form__password-wrap .input {
          padding-right: var(--space-12);
        }

        .auth-form__toggle-pw {
          position: absolute;
          right: var(--space-3);
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: none;
          color: var(--color-text-muted);
          cursor: pointer;
          padding: var(--space-1);
          transition: color var(--duration-fast) var(--ease-out);
        }

        .auth-form__toggle-pw:hover {
          color: var(--color-text-primary);
        }

        .password-strength {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .password-strength__bar {
          flex: 1;
          height: 4px;
          border-radius: var(--radius-full);
          background: var(--color-border);
          overflow: hidden;
        }

        .password-strength__fill {
          height: 100%;
          border-radius: var(--radius-full);
          transition: width var(--duration-normal) var(--ease-out), background var(--duration-normal) var(--ease-out);
        }

        .password-strength__label {
          font-size: var(--text-xs);
          font-weight: 600;
          min-width: 50px;
        }

        .auth-form__checkbox {
          display: flex;
          align-items: flex-start;
          gap: var(--space-3);
          font-size: var(--text-sm);
          color: var(--color-text-secondary);
          cursor: pointer;
        }

        .auth-form__checkbox input[type="checkbox"] {
          width: 18px;
          height: 18px;
          margin-top: 2px;
          accent-color: var(--color-gold);
          cursor: pointer;
          flex-shrink: 0;
        }

        .auth-form__error {
          font-size: var(--text-sm);
          color: var(--color-error);
          margin: 0;
          padding: var(--space-3) var(--space-4);
          border-radius: var(--radius-md);
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
        }

        .auth-form__spinner {
          width: 20px;
          height: 20px;
          border: 2px solid transparent;
          border-top-color: currentColor;
          border-radius: 50%;
          animation: spin 600ms linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .auth-form__divider {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          color: var(--color-text-muted);
          font-size: var(--text-sm);
        }

        .auth-form__divider::before,
        .auth-form__divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: var(--color-border);
        }

        .auth-form__switch {
          text-align: center;
          font-size: var(--text-sm);
          color: var(--color-text-muted);
          margin: 0;
        }

        .auth-form__switch-link {
          color: var(--color-gold);
          font-weight: 500;
          transition: color var(--duration-fast) var(--ease-out);
        }

        .auth-form__switch-link:hover {
          color: var(--color-gold-light);
        }

        @media (max-width: 1024px) {
          .auth-page {
            grid-template-columns: 1fr;
          }

          .auth-page__visual {
            display: none;
          }

          .auth-page__form-side {
            min-height: 100vh;
          }
        }
      `}</style>
    </main>
  );
}
