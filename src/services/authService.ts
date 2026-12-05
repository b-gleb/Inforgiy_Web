import { exchangeToken } from "./api";
import { clearToken, loadPersistedToken } from "./tokenStorage";

export async function ensureToken(initDataUnsafe: object): Promise<string> {
  /**
   * Returns a valid access token.
   * - If a fresh token is already in persistent storage, returns it without
   *   re-authenticating.
   * - Otherwise, re-authenticates using `initDataUnsafe` and persists the new
   *   token.
   */

  const existing = await loadPersistedToken();
  if (existing) return existing;
  return exchangeToken(initDataUnsafe);
}

export async function logout(): Promise<void> {
  /** Clears the persisted JWT. The user will be re-authenticated on next load. */
  await clearToken();
}
