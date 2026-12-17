import {
  createRootRouteWithContext,
  Outlet,
  retainSearchParams,
} from "@tanstack/react-router";

import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import type { User } from "oidc-client-ts";
import { Toaster } from "sonner";

import { Spinner } from "@/components/ui/spinner";
import { TooltipProvider } from "@/components/ui/tooltip";

import { ThemeProvider } from "@/context/ThemeContext";

export interface RouterAuthContext {
  auth: {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (returnTo?: string) => Promise<void>;
    logout: () => Promise<void>;
    getAccessToken: () => Promise<string | null>;
  } | null;
}

export const Route = createRootRouteWithContext<RouterAuthContext>()({
  component: RootPage,
  pendingComponent: Spinner,
  search: {
    middlewares: [retainSearchParams(true)],
  },
});

function RootPage() {
  const { hostname } = location;

  return (
    <ThemeProvider>
      <TooltipProvider>
        <Toaster position="bottom-center" duration={7000} />
        <Outlet />
        {hostname === "localhost" && <TanStackRouterDevtools />}
      </TooltipProvider>
    </ThemeProvider>
  );
}
