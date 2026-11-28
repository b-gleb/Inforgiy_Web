import type { Color } from "@/types/user";

// TODO: Consolidate the types

/** Department identifiers as used by the API ("branch" keys on the wire). */
export type DepartmentId = "lns" | "di" | "gp" | "orel" | "ryaz";

/** GET /departments/{departmentId} response. */
export interface Department {
  id: DepartmentId;
  name: string;
  maxDuties: number;
}

/** One membership entry of GET /users/{userId}. */
export interface UserDepartmentMembership {
  department: DepartmentId;
  nick: string;
  color: Color;
  isAdmin: boolean;
}

/** GET /users/{userId} response. */
export interface UserDetail {
  id: number;
  username: string;
  departments: UserDepartmentMembership[];
}

/** POST /auth/telegram-webapp response. */
export interface JwtResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
}

/** Overall authentication state exposed to the UI. */
export type AuthStatus = "loading" | "authenticated" | "forbidden" | "error";
