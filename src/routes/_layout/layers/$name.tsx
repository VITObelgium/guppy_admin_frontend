import { z } from "zod";

import { createFileRoute } from "@tanstack/react-router";

import { LayerDetailPage } from "pages/LayerDetailPage";

export const Route = createFileRoute("/_layout/layers/$name")({
  component: RouteComponent,
  params: {
    parse: (rawParams) => {
      return z
        .object({
          name: z.string(),
        })
        .parse(rawParams);
    },
  },
});

function RouteComponent() {
  const { name } = Route.useParams();
  return <LayerDetailPage name={name} />;
}
