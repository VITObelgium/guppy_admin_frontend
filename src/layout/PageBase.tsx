import { styled } from "@mui/material";

import logo from "assets/guppy-logo-circle.svg";

export const PageBase = styled("main")`
  position: relative;
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;
  background-color: ${({ theme }) => theme.palette.background.paper};

  &:before {
    background: url(${logo}) no-repeat bottom right;
    background-position: bottom -150px left -150px;
    content: "";
    position: fixed;
    inset: 0;
    opacity: 0.03;
    pointer-events: none;
    transform: scaleX(-1);
  }
`;
