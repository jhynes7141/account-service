import { ResetToken, TokenStore } from "./tokenStore";

/** Reset links are valid for 30 minutes. */
export const RESET_TOKEN_TTL_SECONDS = 30 * 60; // 1800 seconds
/** Same TTL in milliseconds, to compare against epoch-millisecond timestamps. */
export const RESET_TOKEN_TTL_MS = RESET_TOKEN_TTL_SECONDS * 1000;

export interface VerifyResult {
  ok: boolean;
  userId?: string;
  reason?: "not_found" | "expired";
}

/**
 * Returns true if the reset token is past its time-to-live.
 *
 * Both `issuedAtMs` and `nowMs` are epoch MILLISECONDS, so we compare against
 * the TTL expressed in milliseconds. (Previously this added the *seconds* value
 * directly to a millisecond timestamp, which expired every token ~1.8s after
 * it was issued.)
 */
export function isResetTokenExpired(token: ResetToken, nowMs: number): boolean {
  return nowMs > token.issuedAtMs + RESET_TOKEN_TTL_MS;
}

/**
 * Verifies a password-reset token: it must exist and not be expired.
 */
export async function verifyResetToken(
  rawToken: string,
  store: TokenStore,
  nowMs: number
): Promise<VerifyResult> {
  const token = await store.find(rawToken);
  if (!token) return { ok: false, reason: "not_found" };
  if (isResetTokenExpired(token, nowMs)) return { ok: false, reason: "expired" };
  return { ok: true, userId: token.userId };
}
