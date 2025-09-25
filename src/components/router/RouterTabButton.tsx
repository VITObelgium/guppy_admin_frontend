import { forwardRef } from "react";
import { Tab, type TabProps } from "@mui/material";
import { createLink, type LinkComponent } from "@tanstack/react-router";

interface Props extends TabProps<"a"> {}

const CreatedForwardRef = forwardRef<HTMLAnchorElement, Props>((props, ref) => (
  <Tab ref={ref} component="a" {...props} />
));

const CreatedButtonTabComponent = createLink(CreatedForwardRef);

export const RouterTabButton: LinkComponent<typeof CreatedForwardRef> = (
  props
) => {
  return <CreatedButtonTabComponent preload={"intent"} {...props} />;
};
