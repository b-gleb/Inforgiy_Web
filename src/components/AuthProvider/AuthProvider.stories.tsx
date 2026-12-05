import type { Meta, StoryObj } from "@storybook/react";
import type { ReactNode } from "react";
import { AuthContext, type AuthContextValue } from "@/hooks/useAuth";
import AuthProvider from "./AuthProvider";

type Story = StoryObj<typeof meta>;
const meta: Meta<typeof AuthProvider> = {
  title: "Components/AuthProvider",
  component: AuthProvider,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Wraps the app tree, runs the JWT auth flow on mount, shows a forbidden animation on 403/404, and renders children once authenticated."
      }
    }
  }
};

export default meta;

function makeCtx(overrides: Partial<AuthContextValue>): AuthContextValue {
  return {
    status: "authenticated",
    userId: 123456789,
    username: "@b_gleb",
    departments: {},
    getToken: () => "mock-token",
    login: async () => {},
    logout: async () => {},
    ...overrides
  };
}

function withAuthCtx(ctx: AuthContextValue, children: ReactNode) {
  return (
    <AuthContext.Provider value={ctx}>
      <AuthProvider>{children}</AuthProvider>
    </AuthContext.Provider>
  );
}

export const Authenticated: Story = {
  render: () =>
    withAuthCtx(
      makeCtx({ status: "authenticated" }),
      <div className="p-4 text-center">✅ App is loaded and authenticated.</div>
    )
};

export const Forbidden: Story = {
  render: () =>
    withAuthCtx(
      makeCtx({ status: "forbidden" }),
      <div className="p-4">This should not be visible.</div>
    )
};

export const Loading: Story = {
  render: () =>
    withAuthCtx(
      makeCtx({ status: "loading" }),
      <div className="p-4 text-center">🔄 Auth in progress (children still visible).</div>
    )
};
