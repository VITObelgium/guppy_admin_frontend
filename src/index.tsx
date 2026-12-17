import { type ComponentPropsWithoutRef, StrictMode } from "react";

import { QueryClientProvider } from "@tanstack/react-query";
import { createRouter, Navigate, RouterProvider } from "@tanstack/react-router";

import { t } from "i18next";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";

import { bootstrap } from "@/config/bootstrap";
import { GlobalErrorFallBack } from "@/components/boundary/GlobalErrorFallBack";
import { Spinner } from "@/components/ui/spinner";

import { routeTree } from "@/routeTree.gen";
import "@/styles/global.css";

import { queryClient } from "@/config/queryClient";

import { AuthProvider, useAuth } from "@/context/auth/AuthProvider";

const router = createRouter({
  routeTree,
  defaultPendingComponent: () => (
    <div className="grid min-h-[calc(100dvh-68px)] place-items-center">
      <Spinner aria-label={t("label.loading")} />
    </div>
  ),
  defaultErrorComponent: ({ error }) => (
    <p>{error instanceof Error ? error.message : String(error)}</p>
  ),
  defaultNotFoundComponent: () => (
    <Navigate to="/layers" search={{ lq: "", lo: 0, ll: 100 }} />
  ),
  context: { auth: null },
  basepath: "/guppy/admin",
  notFoundMode: "fuzzy",
  defaultPreload: "intent",
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

function AppRouter(props: ComponentPropsWithoutRef<typeof RouterProvider>) {
  const auth = useAuth();

  if (auth.isLoading) {
    return null;
  }

  return (
    <RouterProvider
      {...props}
      context={{
        auth,
      }}
    />
  );
}
async function prepare() {
  await bootstrap();
  createRoot(document.getElementById("root") as HTMLElement).render(
    <StrictMode>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <ErrorBoundary FallbackComponent={GlobalErrorFallBack}>
            <AppRouter
              router={router}
              defaultPreload="intent"
              defaultPendingMs={1000}
              defaultPendingMinMs={500}
            />
          </ErrorBoundary>
        </QueryClientProvider>
      </AuthProvider>
    </StrictMode>
  );
}
prepare();
