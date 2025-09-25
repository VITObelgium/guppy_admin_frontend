import { styled } from "@mui/material";

import logo from "assets/guppy-logo-circle.svg";

export const PageBase = styled("main")`
  position: relative;
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;

  &:after {
    background: url(${logo}) no-repeat bottom right;
    background-position: bottom -150px left -150px;
    content: "";
    position: absolute;
    inset: 0;
    opacity: 0.03;
    pointer-events: none;
    transform: scaleX(-1);
  }
`;
