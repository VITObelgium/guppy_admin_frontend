import { createFileRoute } from "@tanstack/react-router";

import { LayerNewPage } from "pages/LayerNewPage";

export const Route = createFileRoute("/_layout/layers/new")({
  component: RouteComponent,
});

function RouteComponent() {
  return <LayerNewPage />;
}
