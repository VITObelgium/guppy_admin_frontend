# Guppy admin frontend

React and TypeScript with Vite, TanStack Router, Query and Form, and shadcn/ui (Base UI) with Tailwind CSS.

## Development

Use Node.js 24 LTS or newer and pnpm 12.29.0.

```sh
pnpm install --frozen-lockfile
pnpm start
```

Open `https://localhost:5173/guppy/admin/layers`. The development server uses the proxy settings in `vite.config.mts` to reach the Guppy backend.

Run `pnpm build` to type-check the app and write a production build to `build/`.

## UI components

Shared primitives live in `src/components/ui/`. The shadcn configuration in `components.json` uses the Base Nova style and Lucide icons. Update the light and dark theme tokens in `src/styles/global.css` rather than hardcoding colors in feature components.
