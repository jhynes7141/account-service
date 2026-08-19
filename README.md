# account-service

Handles account authentication for web and mobile clients: login, session
issuance, and **self-service password reset**.

## Responsibilities

- Authenticate credentials and issue sessions (`src/auth`)
- Issue and verify time-limited password-reset tokens (`src/auth/passwordReset.ts`)
- Persist single-use reset tokens (`src/auth/tokenStore.ts`)

## Password reset flow

1. User requests a reset -> we generate a single-use token and email a link.
2. User clicks the link -> we verify the token exists and is **not expired**.
3. User sets a new password -> the token is consumed (deleted).

Reset links are intended to be valid for **30 minutes**.
