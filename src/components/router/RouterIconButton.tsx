import { forwardRef } from "react";
import { IconButton, type IconButtonProps } from "@mui/material";
import { createLink, type LinkComponent } from "@tanstack/react-router";

interface Props extends IconButtonProps<"a"> {}

const CreatedForwardRef = forwardRef<HTMLAnchorElement, Props>((props, ref) => (
  <IconButton ref={ref} component="a" {...props} />
));

const CreatedComponent = createLink(CreatedForwardRef);

export const RouterIconButton: LinkComponent<typeof CreatedForwardRef> = (
  props
) => {
  return <CreatedComponent preload={"intent"} {...props} />;
};
