"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  
  const [email, setEmail] = useState("chedykorbi2021@gmail.com");
  const [password, setPassword] = useState("Azerty123$");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Invalid email or password.");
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
            <rect width="32" height="32" rx="8" fill="url(#auth-logo-grad)" />
            <path d="M9 12L16 22L23 12" stroke="#09090B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <defs>
              <linearGradient id="auth-logo-grad" x1="0" y1="0" x2="32" y2="32">
                <stop stopColor="#D4B97A" />
                <stop offset="1" stopColor="#B8944D" />
              </linearGradient>
            </defs>
          </svg>
          <h2 className="display-md" style={{ maxWidth: 360, color: "var(--color-black)" }}>
            Welcome back to Virtual&nbsp;Guest
          </h2>
          <p className="body-md" style={{ maxWidth: 320, color: "var(--color-text-secondary)" }}>
            Continue managing your events and connecting loved ones across the globe.
          </p>
        </div>
      </div>

      {/* Right: Form */}
      <div className="auth-page__form-side">
        <div className="auth-page__form-container">
          <div className="auth-page__form-header">
            <h1 className="display-sm">Sign In</h1>
            <p className="body-sm">
              Enter your credentials to access your organiser dashboard.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-form__field">
              <label htmlFor="login-email" className="label">
                Email Address
              </label>
              <input
                id="login-email"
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
              <div className="auth-form__label-row">
                <label htmlFor="login-password" className="label" style={{ marginBottom: 0 }}>
                  Password
                </label>
                <Link href="#" className="auth-form__forgot">
                  Forgot password?
                </Link>
              </div>
              <div className="auth-form__password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="input input-lg"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="auth-form__toggle-pw"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" strokeLinecap="round" strokeLinejoin="round" />
                      <line x1="1" y1="1" x2="23" y2="23" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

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
                "Sign In"
              )}
            </button>
          </form>

          <div className="auth-form__divider">
            <span>or</span>
          </div>

          <p className="auth-form__switch">
            Don&rsquo;t have an account?{" "}
            <Link href="/signup" className="auth-form__switch-link">
               Create one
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

        .auth-page__visual-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          gap: var(--space-6);
          padding: var(--space-8);
          max-width: 440px;
        }

        .auth-page__form-side {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-8);
          background: var(--color-surface);
        }

        .auth-page__form-container {
          width: min(440px, 100%);
          display: flex;
          flex-direction: column;
          gap: var(--space-8);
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

        .auth-form__label-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .auth-form__forgot {
          font-size: var(--text-xs);
          color: var(--color-gold);
          transition: color var(--duration-fast) var(--ease-out);
        }

        .auth-form__forgot:hover {
          color: var(--color-gold-dark);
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
          color: var(--color-gold-dark);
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
