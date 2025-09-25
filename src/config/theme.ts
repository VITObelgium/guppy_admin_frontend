import {
  createTheme,
  type CommonColors,
  type SimplePaletteColorOptions,
  type ThemeOptions,
} from "@mui/material/styles";

interface TextColors {
  primary: string;
  secondary: string | undefined;
  disabled: string;
  hint: string;
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    small: true;
  }
}

declare module "@mui/material/Toolbar" {
  interface ToolbarPropsVariantOverrides {
    small: true;
  }
}

export const theme = (() => {
  const sansFont =
    "Avenir LT Std, avenir next, avenir,-apple-system, BlinkMacSystemFont, segoe ui, helvetica neue, helvetica, Ubuntu, roboto, noto, arial, sans-serif";

  const borderRadius: number = 4;

  const commonColors: CommonColors = {
    black: "#000",
    white: "#fff",
  };
  const primary: SimplePaletteColorOptions = {
    main: "#002E56",
  };
  const themeColors: SimplePaletteColorOptions = {
    main: "#ddf7ff",
  };
  const secondary: SimplePaletteColorOptions = {
    main: "#ddf7ff",
  };
  const success: SimplePaletteColorOptions = {
    main: "rgb(75 ,161 ,68)",
  };
  const error: SimplePaletteColorOptions = {
    main: "#ff9292",
  };
  const warning: SimplePaletteColorOptions = {
    light: "rgb(183 ,171 ,31)",
    main: "rgb(150 ,140 ,25)",
    dark: "rgb(108 ,101 ,18)",
    contrastText: commonColors.white,
  };
  const text: TextColors = {
    primary: "rgba(0, 0, 0, 1)",
    secondary: "rgba(0, 0, 0, 0.8)",
    disabled: "rgba(0, 0, 0, 0.4)",
    hint: "rgba(0, 0, 0, 0.4)",
  };

  const defaultTheme = createTheme({
    palette: {
      primary,
      secondary,
      text,
      success,
      warning,
      error,
    },
    typography: {
      fontFamily: sansFont,
    },
  });

  const overrides: ThemeOptions = {
    palette: {
      primary,
      secondary,
      text,
      success,
      warning,
      error,
      background: {},
      common: commonColors,
    },
    typography: {
      fontFamily: sansFont,
    },
    shape: {
      borderRadius: borderRadius,
    },
    components: {
      MuiCssBaseline: {},
      MuiSkeleton: {
        styleOverrides: {
          root: {
            backgroundColor: themeColors.main,
            transform: "scale(1, 1)",
          },
        },
      },
      MuiTypography: {
        variants: [
          {
            props: { variant: "small" },
            style: {
              fontSize: "0.65rem",
              fontWeight: "lighter",
            },
          },
        ],
      },
      MuiToolbar: {
        variants: [
          {
            props: { variant: "small" },
            style: {
              minHeight: defaultTheme.spacing(4),
              maxHeight: defaultTheme.spacing(4),
              zIndex: defaultTheme.zIndex.appBar + 101,
            },
          },
        ],
      },
    },
  };

  return createTheme(defaultTheme, overrides);
})();
