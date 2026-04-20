const LOCK_WINDOW_MS = 15 * 60 * 1000;

type AttemptState = {
  failures: number;
  blockedUntil: number | null;
};

type RateLimitStatus = {
  isBlocked: boolean;
  retryAfterSeconds: number;
};

const globalForPinAttempts = globalThis as typeof globalThis & {
  __virtualGuestPinAttempts?: Map<string, AttemptState>;
};

const attemptStore =
  globalForPinAttempts.__virtualGuestPinAttempts ?? new Map<string, AttemptState>();

globalForPinAttempts.__virtualGuestPinAttempts = attemptStore;

export function getPinRateLimitStatus(key: string): RateLimitStatus {
  const state = attemptStore.get(key);

  if (!state || !state.blockedUntil) {
    return { isBlocked: false, retryAfterSeconds: 0 };
  }

  if (Date.now() > state.blockedUntil) {
    attemptStore.delete(key);
    return { isBlocked: false, retryAfterSeconds: 0 };
  }

  return {
    isBlocked: true,
    retryAfterSeconds: Math.ceil((state.blockedUntil - Date.now()) / 1000),
  };
}

export function registerPinFailure(key: string): RateLimitStatus {
  const state = attemptStore.get(key) ?? {
    failures: 0,
    blockedUntil: null,
  };

  state.failures += 1;

  if (state.failures >= 3) {
    state.failures = 0;
    state.blockedUntil = Date.now() + LOCK_WINDOW_MS;
  }

  attemptStore.set(key, state);

  return getPinRateLimitStatus(key);
}

export function clearPinFailures(key: string): void {
  attemptStore.delete(key);
}
