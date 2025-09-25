import { forwardRef } from "react";
import { MenuItem, type MenuItemProps } from "@mui/material";
import { createLink, type LinkComponent } from "@tanstack/react-router";

interface Props extends MenuItemProps<"a"> {}

const CreatedForwardRef = forwardRef<HTMLAnchorElement, Props>((props, ref) => (
  <MenuItem ref={ref} component="a" {...props} />
));

const CreatedButtonLinkComponent = createLink(CreatedForwardRef);

export const RouterMenuItem: LinkComponent<typeof CreatedForwardRef> = (
  props
) => {
  return <CreatedButtonLinkComponent preload={"intent"} {...props} />;
};
