export interface ResetToken {
  /** Opaque single-use token string emailed to the user. */
  token: string;
  userId: string;
  /** When the token was issued, as epoch MILLISECONDS. */
  issuedAtMs: number;
}

export interface TokenStore {
  find(token: string): Promise<ResetToken | null>;
  save(token: ResetToken): Promise<void>;
  delete(token: string): Promise<void>;
}
