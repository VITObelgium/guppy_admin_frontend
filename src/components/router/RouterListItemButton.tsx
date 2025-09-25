import { forwardRef } from "react";
import { ListItemButton, type ListItemButtonProps } from "@mui/material";
import { createLink, type LinkComponent } from "@tanstack/react-router";

interface Props extends ListItemButtonProps<"a"> {}

const CreatedForwardRef = forwardRef<HTMLAnchorElement, Props>((props, ref) => (
  <ListItemButton ref={ref} component="a" {...props} />
));

const CreatedComponent = createLink(CreatedForwardRef);

export const RouterListItemButton: LinkComponent<typeof CreatedForwardRef> = (
  props
) => {
  return <CreatedComponent preload={"intent"} {...props} />;
};
