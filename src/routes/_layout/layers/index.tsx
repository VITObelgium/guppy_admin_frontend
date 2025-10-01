import z from "zod";

import { createFileRoute } from "@tanstack/react-router";

import { LayersPage } from "pages/LayersPage";

export const Route = createFileRoute("/_layout/layers/")({
  component: RouteComponent,
  validateSearch: (search) => {
    const validate = z.object({
      lq: z.string().optional().default(""),
      lo: z.number().min(0).optional().catch(0).default(0),
      ll: z.number().min(10).optional().catch(100).default(100),
    });
    return validate.parse(search);
  },
});

function RouteComponent() {
  const { lq: query, lo: offset, ll: limit } = Route.useSearch();
  const navigate = Route.useNavigate();

  function onQueryChange(q: string) {
    navigate({ search: (prev) => ({ ...prev, lq: q }) });
  }

  function onUpdate(offset: number, limit: number) {
    navigate({ search: (prev) => ({ ...prev, lo: offset, ll: limit }) });
  }

  return (
    <LayersPage
      query={query}
      limit={limit}
      offset={offset}
      onUpdate={onUpdate}
      onQueryChange={onQueryChange}
    />
  );
}
