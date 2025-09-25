import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_layout/stats/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/stats/"!</div>
}
