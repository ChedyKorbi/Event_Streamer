import { createHash, createHmac, randomUUID, timingSafeEqual } from "crypto";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";

const MAGIC_LINK_SECRET = process.env.MAGIC_LINK_SECRET ?? "dev_magic_link_secret_change_me";
const SESSION_SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET ?? "dev_session_secret_change_me"
);
const PIN_SALT = process.env.PIN_SALT ?? "virtual_guest_pin_salt";

interface MagicTokenPayload {
  slug: string;
  guestId: string;
  exp: number;
  nonce: string;
}

export interface SessionClaims extends JWTPayload {
  slug: string;
  guestName: string;
  guestId?: string;
  mode: "pin" | "magic";
}

function signMagicPayload(encodedPayload: string): string {
  return createHmac("sha256", MAGIC_LINK_SECRET)
    .update(encodedPayload)
    .digest("base64url");
}

export function hashPin(pin: string): string {
  return createHash("sha256").update(`${pin}:${PIN_SALT}`).digest("hex");
}

export function createMagicLinkToken(input: {
  slug: string;
  guestId: string;
  expiresAt: Date;
}): string {
  const payload: MagicTokenPayload = {
    slug: input.slug,
    guestId: input.guestId,
    exp: input.expiresAt.getTime(),
    nonce: randomUUID(),
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = signMagicPayload(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

export function verifyMagicLinkToken(
  token: string,
  expectedSlug: string
): Pick<MagicTokenPayload, "guestId" | "slug"> | null {
  const [encodedPayload, signature] = token.split(".");

  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSignature = signMagicPayload(encodedPayload);

  if (expectedSignature.length !== signature.length) {
    return null;
  }

  const isValidSignature = timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(signature)
  );

  if (!isValidSignature) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf-8")
    ) as MagicTokenPayload;

    if (payload.slug !== expectedSlug) {
      return null;
    }

    if (payload.exp < Date.now()) {
      return null;
    }

    return {
      guestId: payload.guestId,
      slug: payload.slug,
    };
  } catch {
    return null;
  }
}

export function getSessionCookieName(slug: string): string {
  return `vg_session_${slug}`;
}

export async function createSessionToken(claims: {
  slug: string;
  guestName: string;
  mode: "pin" | "magic";
  guestId?: string;
}): Promise<string> {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .setAudience("virtual-guest-watch")
    .setIssuer("virtual-guest")
    .sign(SESSION_SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, SESSION_SECRET, {
      audience: "virtual-guest-watch",
      issuer: "virtual-guest",
    });

    if (
      typeof payload.slug !== "string" ||
      typeof payload.guestName !== "string" ||
      (payload.mode !== "pin" && payload.mode !== "magic")
    ) {
      return null;
    }

    return payload as SessionClaims;
  } catch {
    return null;
  }
}
