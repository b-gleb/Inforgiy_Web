/**
 * Minimal typings for the parts of the Telegram WebApp JS API that the
 * auth-related TypeScript modules touch.
 */

type TelegramStorageCallback = (
  error: unknown,
  valueOrSuccess?: string | boolean,
  restorable?: boolean
) => void;

interface TelegramStorageLike {
  setItem(key: string, value: string, callback?: TelegramStorageCallback): unknown;
  getItem(key: string, callback: TelegramStorageCallback): unknown;
  removeItem(key: string, callback?: TelegramStorageCallback): unknown;
}

interface TelegramWebAppLike {
  initDataUnsafe?: Record<string, unknown> & {
    user?: { id?: number };
  };
  isVersionAtLeast?(version: string): boolean;
  SecureStorage?: TelegramStorageLike;
  CloudStorage?: TelegramStorageLike;
}

declare global {
  var Telegram: { WebApp?: TelegramWebAppLike } | undefined;
  interface Window {
    Telegram?: { WebApp?: TelegramWebAppLike };
  }
}

export {};
