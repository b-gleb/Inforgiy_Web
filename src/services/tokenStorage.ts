import type { JwtResponse } from "@/types/auth";

/**
 * Tiered JWT persistence.
 *
 * 1. Telegram `SecureStorage` (Bot API 9.0+) — Keychain / Keystore backed,
 *    encrypted at rest. Preferred backend whenever available.
 * 2. Telegram `CloudStorage` (Bot API 6.9+) — for older clients
 * 3. `localStorage` — development only, when the app runs as a plain
 *    website with mocked `initDataUnsafe` and no Telegram WebApp is present.
 *
 * The token is additionally mirrored in module-level memory so that request
 * interceptors can attach it synchronously. The persisted copy only serves
 * to skip one auth round trip while the token is still fresh.
 */

const TOKEN_KEY = "jwt";

interface StoredToken {
  accessToken: string;
  expiresAt: number;
}

/** Reject persisted tokens slightly before their real expiry. */
const EXPIRY_SAFETY_MARGIN_MS = 60_000;
type StorageBackend = "secure" | "cloud" | "local";
const webApp = () => globalThis.Telegram?.WebApp;

function detectBackend(): StorageBackend {
  const wa = webApp();
  if (!wa) return "local";
  if (wa.isVersionAtLeast("9.0") && wa.SecureStorage) return "secure";
  if (wa.isVersionAtLeast("6.9") && wa.CloudStorage) return "cloud";
  return "local";
}

// --- Backend adapters -----------

function secureSet(value: string): Promise<void> {
  return new Promise((resolve, reject) => {
    webApp()?.SecureStorage.setItem(
      TOKEN_KEY,
      value,
      (err: string | null, success?: boolean) => {
        if (err || !success) reject(err ?? new Error("SecureStorage.setItem failed"));
        else resolve();
      }
    );
  });
}

function secureGet(): Promise<string | null> {
  return new Promise(resolve => {
    webApp()?.SecureStorage.getItem(
      TOKEN_KEY,
      (err: string | null, value?: string | null) => {
        if (err || typeof value !== "string") resolve(null);
        else resolve(value);
      }
    );
  });
}

function secureRemove(): Promise<void> {
  return new Promise(resolve => {
    webApp()?.SecureStorage.removeItem(TOKEN_KEY, () => resolve());
  });
}

function cloudSet(value: string): Promise<void> {
  return new Promise((resolve, reject) => {
    webApp()?.CloudStorage.setItem(
      TOKEN_KEY,
      value,
      (err: string | null, success?: boolean) => {
        if (err || !success) reject(err ?? new Error("CloudStorage.setItem failed"));
        else resolve();
      }
    );
  });
}

function cloudGet(): Promise<string | null> {
  return new Promise(resolve => {
    webApp()?.CloudStorage.getItem(TOKEN_KEY, (err: string | null, value?: string) => {
      if (err || typeof value !== "string") resolve(null);
      else resolve(value);
    });
  });
}

function cloudRemove(): Promise<void> {
  return new Promise(resolve => {
    webApp()?.CloudStorage.removeItem(TOKEN_KEY, () => resolve());
  });
}

function localSet(value: string): Promise<void> {
  window.localStorage.setItem(TOKEN_KEY, value);
  return Promise.resolve();
}

function localGet(): Promise<string | null> {
  try {
    return Promise.resolve(window.localStorage.getItem(TOKEN_KEY));
  } catch {
    return Promise.resolve(null);
  }
}

function localRemove(): Promise<void> {
  window.localStorage.removeItem(TOKEN_KEY);
  return Promise.resolve();
}

const adapters = {
  secure: { set: secureSet, get: secureGet, remove: secureRemove },
  cloud: { set: cloudSet, get: cloudGet, remove: cloudRemove },
  local: { set: localSet, get: localGet, remove: localRemove }
} as const;

// --- In-memory mirror ------------------------------------------------------

let memoryToken: StoredToken | null = null;

function isValid(token: StoredToken | null): token is StoredToken {
  return token !== null && Date.now() < token.expiresAt - EXPIRY_SAFETY_MARGIN_MS;
}

function parseStored(raw: string | null): StoredToken | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredToken;
    if (typeof parsed.accessToken !== "string" || typeof parsed.expiresAt !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// --- Public API ------------------------------------------------------------

/**
 * Synchronously returns the access token if one is loaded in memory and is
 * still fresh. Does not touch async storage.
 */
export function getAccessToken(): string | null {
  return isValid(memoryToken) ? memoryToken.accessToken : null;
}

/**
 * Loads a previously persisted token into memory (if still fresh).
 * Returns the access token or null.
 */
export async function loadPersistedToken(): Promise<string | null> {
  const backend = detectBackend();
  const stored = parseStored(await adapters[backend].get());
  memoryToken = stored;
  if (isValid(stored)) {
    return stored.accessToken;
  }
  return null;
}

/** Persists a freshly issued JWT and primes the in-memory mirror. */
export async function persistToken(jwt: JwtResponse): Promise<string> {
  const token: StoredToken = {
    accessToken: jwt.accessToken,
    expiresAt: Date.now() + jwt.expiresIn * 1000
  };
  memoryToken = token;
  const backend = detectBackend();
  await adapters[backend].set(JSON.stringify(token)).catch(() => {});
  return token.accessToken;
}

/** Remove the token from both in memory and in the active storage backend. */
export async function clearToken(): Promise<void> {
  memoryToken = null;
  const backend = detectBackend();
  await adapters[backend].remove().catch(() => {});
}

/** For tests: reset the in-memory mirror. */
export function resetMemoryToken(): void {
  memoryToken = null;
}
