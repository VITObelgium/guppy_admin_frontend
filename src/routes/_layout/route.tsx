import z from "zod";

import { createFileRoute } from "@tanstack/react-router";

import { AppLayout } from "layout/AppLayout";

export const Route = createFileRoute("/_layout")({
  component: RouteComponent,
  validateSearch: {
    parse: (raw: Record<string, string>) => {
      const defaultBackgroundId = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches
        ? 1
        : 2;
      const validated = z
        .object({
          bgl: z.number().optional().catch(defaultBackgroundId),
        })
        .parse(raw);

      return {
        ...validated,
      };
    },
  },
});

function RouteComponent() {
  return <AppLayout />;
}
