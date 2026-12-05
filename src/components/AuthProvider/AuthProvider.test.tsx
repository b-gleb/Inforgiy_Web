// biome-ignore-all lint/suspicious/noExplicitAny: used in mocks
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContextProvider } from "@/hooks/useAuth";
import AuthProvider from "./AuthProvider";

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

vi.mock("lottie-react", () => ({
  default: ({ "data-testid": testId }: any) => <div data-testid={testId ?? "lottie"} />
}));

// Mock the Lottie animation JSON import so dynamic import() resolves immediately.
vi.mock("@/assets/denied.json", () => ({ default: {} }));

// Stub useAuth so we can control the status.
const mockLogin = vi.fn();
const mockStatus = { current: "loading" as string };

vi.mock("@/hooks/useAuth", async importOriginal => {
  const actual = await importOriginal<typeof import("@/hooks/useAuth")>();
  return {
    ...actual,
    useAuth: () => ({
      status: mockStatus.current,
      userId: null,
      username: null,
      departments: {},
      getToken: () => null,
      login: mockLogin,
      logout: vi.fn()
    })
  };
});

// Keep Telegram WebApp object absent so the component falls back gracefully.
beforeEach(() => {
  vi.clearAllMocks();
  mockStatus.current = "loading";
  // Ensure no Telegram WebApp in test environment.
  (globalThis as any).Telegram = undefined;
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function renderAuthProvider() {
  return render(
    <AuthContextProvider>
      <AuthProvider>
        <div data-testid="child">Hello</div>
      </AuthProvider>
    </AuthContextProvider>
  );
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("AuthProvider", () => {
  it("calls login on mount", () => {
    renderAuthProvider();
    expect(mockLogin).toHaveBeenCalledTimes(1);
  });

  it("renders children when status is authenticated", async () => {
    mockStatus.current = "authenticated";
    renderAuthProvider();
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("renders children when status is error (page-level error handling takes over)", () => {
    mockStatus.current = "error";
    renderAuthProvider();
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("renders children while loading", () => {
    mockStatus.current = "loading";
    renderAuthProvider();
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("renders forbidden screen and hides children when status is forbidden", async () => {
    mockStatus.current = "forbidden";
    renderAuthProvider();
    await waitFor(() => {
      expect(screen.getByText("Недостаточно прав!")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("child")).not.toBeInTheDocument();
  });
});
