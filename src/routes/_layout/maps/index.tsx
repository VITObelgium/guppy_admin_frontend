import z from "zod";

import { createFileRoute } from "@tanstack/react-router";

import { MapsPage } from "pages/MapsPage";

export const Route = createFileRoute("/_layout/maps/")({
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
          bgl: z.number().catch(defaultBackgroundId),
          sl: z.array(z.number()).catch([]),
        })
        .parse(raw);

      return {
        ...validated,
      };
    },
  },
});

function RouteComponent() {
  return <MapsPage />;
}
