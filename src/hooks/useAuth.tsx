import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { fetchDepartment, fetchUserDetail } from "@/services/api";
import { ensureToken, logout as logoutService } from "@/services/authService";
import { getAccessToken } from "@/services/tokenStorage";
import type {
  AuthStatus,
  Department,
  DepartmentId,
  UserDepartmentMembership
} from "@/types/auth";

// ---------------------------------------------------------------------------
// Derived shape exposed to the UI
// ---------------------------------------------------------------------------

/** Per-department info about the current user, enriched with global department data. */
export interface UserDepartment extends UserDepartmentMembership {
  /** Display name of the department (e.g. "ЛНС"). */
  name: string;
  /** Max simultaneous duties for this department (from /departments/{slug}). */
  maxDuties: number;
}

export interface AuthContextValue {
  /** Current auth lifecycle state. */
  status: AuthStatus;
  /** Telegram user id. null while loading. */
  userId: number | null;
  /** Telegram username with @. null while loading. */
  username: string | null;
  /**
   * Departments the user belongs to, keyed by slug.
   * Empty object while loading.
   */
  departments: Partial<Record<DepartmentId, UserDepartment>>;
  /**
   * Returns the in-memory JWT (never touches async storage).
   * Suitable for use inside synchronous request interceptors.
   */
  getToken: () => string | null;
  /**
   * Run the full auth flow:
   *  1. Exchange initDataUnsafe for JWT (or reuse a cached one).
   *  2. Fetch /users/{userId}.
   *  3. Lazy-fetch /departments/{slug} for each of the user's departments.
   * Updates `status` and all derived fields reactively.
   */
  login: (initDataUnsafe: object) => Promise<void>;
  /** Clears the persisted token and resets auth state. */
  logout: () => Promise<void>;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const AuthContext = createContext<AuthContextValue | null>(null);

export { AuthContext };

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AuthContextProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [userId, setUserId] = useState<number | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [departments, setDepartments] = useState<
    Partial<Record<DepartmentId, UserDepartment>>
  >({});

  // Prevent concurrent login calls
  const loginInProgress = useRef(false);

  const login = useCallback(async (initDataUnsafe: object) => {
    if (loginInProgress.current) return;
    loginInProgress.current = true;
    setStatus("loading");

    try {
      // 1. Obtain a valid JWT.
      await ensureToken(initDataUnsafe);

      // 2. Determine the user id from initDataUnsafe (the cheapest source; the
      //    real validation lives on the server and was already performed when
      //    the token was issued). We read initDataUnsafe here only for the id;
      //    no security decisions are made on this value.
      const unsafe = initDataUnsafe as { user?: { id?: number } };
      const uid = unsafe.user?.id;
      if (!uid) throw new Error("No user id in initDataUnsafe");

      // 3. Fetch the authoritative user detail from the server.
      const userDetail = await fetchUserDetail(uid);

      // 4. Lazy-fetch each department the user belongs to and merge.
      const deptEntries = await Promise.all(
        userDetail.departments.map(async membership => {
          let deptInfo: Department;
          try {
            deptInfo = await fetchDepartment(membership.department);
          } catch {
            // Graceful degradation: use 0 as maxDuties if the dept fetch fails.
            deptInfo = {
              id: membership.department,
              name: membership.department,
              maxDuties: 0
            };
          }
          const enriched: UserDepartment = {
            ...membership,
            name: deptInfo.name,
            maxDuties: deptInfo.maxDuties
          };
          return [membership.department, enriched] as const;
        })
      );

      const deptMap = Object.fromEntries(deptEntries) as Partial<
        Record<DepartmentId, UserDepartment>
      >;

      setUserId(userDetail.id);
      setUsername(userDetail.username);
      setDepartments(deptMap);
      setStatus("authenticated");
    } catch (error: unknown) {
      const status =
        isAxiosErrorWithStatus(error, 403) || isAxiosErrorWithStatus(error, 404)
          ? "forbidden"
          : "error";
      setStatus(status);
    } finally {
      loginInProgress.current = false;
    }
  }, []);

  const logout = useCallback(async () => {
    await logoutService();
    setUserId(null);
    setUsername(null);
    setDepartments({});
    setStatus("loading");
  }, []);

  const getToken = useCallback(() => getAccessToken(), []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, userId, username, departments, getToken, login, logout }),
    [status, userId, username, departments, getToken, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isAxiosErrorWithStatus(error: unknown, status: number): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { status?: unknown } }).response?.status === "number" &&
    (error as { response: { status: number } }).response.status === status
  );
}
