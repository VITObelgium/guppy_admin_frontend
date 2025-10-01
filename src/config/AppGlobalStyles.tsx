import { alpha, darken, useTheme } from "@mui/material";
import GlobalStyles from "@mui/material/GlobalStyles";
import { css, type Keyframes } from "@emotion/react";

import { mixinTransform } from "utils/CSSUtil";

export const AppGlobalStyles = () => {
  const theme = useTheme();

  return (
    <GlobalStyles
      styles={
        css`
          ::-webkit-scrollbar {
            width: 0.5em;
            height: 0.5em;
            background-color: #f5f5f5;
          }
          ::-webkit-scrollbar-track {
            background-color: ${theme.palette.grey[300]};
          }
          ::-webkit-scrollbar-thumb {
            border-radius: 1em;
            width: 0.75em;
            background-color: ${theme.palette.primary.main};
            &:hover {
              background-color: ${darken(theme.palette.primary.main, 0.2)};
            }
          }
          ::selection {
            color: ${theme.palette.getContrastText(theme.palette.primary.main)};
            background: ${theme.palette.primary.main};
          }
          body,
          html {
            scrollbar-width: thin;
            scrollbar-color: ${`${theme.palette.primary.main} ${theme.palette.background.default}`};
          }
          svg {
            fill: currentColor;
          }
          #app,
          #root {
            display: flex;
            flex-direction: column;
            min-height: 100dvh;
            max-height: 100dvh;

            & > header {
              flex: 0 1 100%;
              z-index: ${theme.zIndex.drawer + 1};
            }
            & > nav {
              ${mixinTransform(
                theme.mixins.toolbar,
                "minHeight",
                "marginTop"
              ) as unknown as Keyframes};
            }
            & > main {
              position: relative;
              flex: 1;
              overflow: hidden auto;
            }
            & > footer {
              flex: 0 1 100%;
            }
          }
          strong,
          strong.MuiTypography-root {
            font-weight: 900;
          }
          .maplibregl-ctrl:empty {
            display: none;
          }
          .maplibregl-ctrl button:not(:disabled):hover {
            background-color: inherit;
          }
          kbd,
          &kbd.MuiButton-root {
            border: 1px solid
              ${alpha(
                theme.palette.getContrastText(theme.palette.primary.main),
                0.6
              )};
            color: ${theme.palette.getContrastText(theme.palette.primary.main)};
            min-width: unset;
            line-height: 1;
            border-radius: ${theme.spacing(1)};
            font-size: 0.7rem;
            font-weight: 700;
            font-family: Menlo, Courier;
            & > span {
              transform: translateY(1.25px);
            }
          }
          .backdrop-blur {
            content: "";
            display: block;
            position: fixed;
            inset: 0;
            background: #1a1e2399;
            backdrop-filter: blur(2px); // saturate(150%);
            z-index: ${theme.zIndex.modal};
            background-clip: padding-box;
          }
        `.styles
      }
    />
  );
};
