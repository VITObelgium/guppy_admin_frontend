import type { LinkComponent } from "@tanstack/react-router";

import { RouterLinkButton } from "./RouterLinkButton";

export const RouterIconButton: LinkComponent<typeof RouterLinkButton> =
  function RouterIconButton(props) {
    return <RouterLinkButton variant="ghost" size="icon" {...props} />;
  };
