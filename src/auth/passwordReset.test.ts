import {
  verifyResetToken,
  isResetTokenExpired,
  RESET_TOKEN_TTL_MS,
} from "./passwordReset";
import { ResetToken, TokenStore } from "./tokenStore";

class InMemoryTokenStore implements TokenStore {
  private map = new Map<string, ResetToken>();
  async find(token: string): Promise<ResetToken | null> {
    return this.map.get(token) ?? null;
  }
  async save(t: ResetToken): Promise<void> {
    this.map.set(t.token, t);
  }
  async delete(token: string): Promise<void> {
    this.map.delete(token);
  }
}

const NOW = 1_700_000_000_000; // fixed epoch ms for deterministic tests

function tokenIssuedAgo(ms: number): ResetToken {
  return { token: "tok_abc", userId: "user_1", issuedAtMs: NOW - ms };
}

describe("password reset token expiry", () => {
  it("accepts a token clicked 5 minutes after issue", async () => {
    const store = new InMemoryTokenStore();
    await store.save(tokenIssuedAgo(5 * 60 * 1000));
    const res = await verifyResetToken("tok_abc", store, NOW);
    expect(res.ok).toBe(true);
    expect(res.userId).toBe("user_1");
  });

  it("accepts a token used seconds after issue (regression: used to expire in ~2s)", () => {
    expect(isResetTokenExpired(tokenIssuedAgo(2000), NOW)).toBe(false);
  });

  it("rejects a token older than 30 minutes", async () => {
    const store = new InMemoryTokenStore();
    await store.save(tokenIssuedAgo(RESET_TOKEN_TTL_MS + 1000));
    const res = await verifyResetToken("tok_abc", store, NOW);
    expect(res.ok).toBe(false);
    expect(res.reason).toBe("expired");
  });

  it("rejects an unknown token", async () => {
    const store = new InMemoryTokenStore();
    const res = await verifyResetToken("nope", store, NOW);
    expect(res.ok).toBe(false);
    expect(res.reason).toBe("not_found");
  });
});
