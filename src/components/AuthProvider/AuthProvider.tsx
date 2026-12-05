import { lazy, Suspense, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";

// Lazy-load heavy Lottie + animation JSON only when the forbidden screen is needed.
const Lottie = lazy(() => import("lottie-react"));

interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * Wraps the app tree and runs the auth flow on mount.
 *
 * - Shows a loading blank screen while auth is in progress (the app's own loading component handles that inside Main.jsx).
 * - Renders a full-screen forbidden animation for 403/404 responses.
 * - Renders children once auth succeeds.
 * - Renders children in error state too (let the page-level components handle individual request errors with toast notifications as before).
 */
export default function AuthProvider({ children }: AuthProviderProps) {
  const { status, login } = useAuth();
  const [animationData, setAnimationData] = useState<object | null>(null);

  // Run auth once on mount.
  useEffect(() => {
    const initDataUnsafe = getInitDataUnsafe();
    login(initDataUnsafe);
  }, [login]);

  // Lazy-load the denied animation only when we know auth is forbidden.
  useEffect(() => {
    if (status !== "forbidden") return;
    const controller = new AbortController();
    import("@/assets/denied.json").then(module => {
      if (!controller.signal.aborted) setAnimationData(module.default as object);
    });
    return () => controller.abort();
  }, [status]);

  if (status === "forbidden") {
    return (
      <div className="flex justify-center items-center h-screen w-screen">
        <div className="w-[50%]">
          <Suspense fallback={null}>
            {animationData && <Lottie animationData={animationData} />}
          </Suspense>
          <p className="text-center dark:text-white">Недостаточно прав!</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// Helpers

/**
 * Returns `initDataUnsafe` from Telegram WebApp in production, or falls back
 * to the value of the `VITE_INIT_DATA_UNSAFE` env variable in development.
 */
function getInitDataUnsafe(): object {
  const wa = globalThis.Telegram?.WebApp;
  if (wa && Object.keys(wa.initDataUnsafe ?? {}).length > 0) {
    return wa.initDataUnsafe;
  }
  // Development fallback.
  try {
    const raw = import.meta.env.VITE_INIT_DATA_UNSAFE;
    if (raw) return JSON.parse(raw) as object;
  } catch {
    // Swallow parse errors. Server will reject the request and show the error state.
  }
  return {};
}
