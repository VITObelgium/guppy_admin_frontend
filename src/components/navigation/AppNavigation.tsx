import { useMemo } from "react";
import { alpha, styled, Tabs } from "@mui/material";

import { useTranslation } from "react-i18next";
import { useLocation } from "@tanstack/react-router";

import { useCurrentThemeMode } from "hooks/mediaHooks";

import { RouterTabButton } from "components/router/RouterTabButton";

export function AppNavigation() {
  const { t } = useTranslation();
  const mode = useCurrentThemeMode();
  const { pathname } = useLocation();
  const activeTab = useMemo(() => {
    const parts = pathname.split("/");

    return parts[3] || false;
  }, [pathname]);

  return (
    <Styles component="nav" value={activeTab}>
      <RouterTabButton
        to="/layers"
        search={{ lq: "", lo: 0, ll: 100 }}
        label={t("label.layers")}
        value="layers"
      />
      <RouterTabButton
        to="/maps"
        label={t("label.map")}
        value="maps"
        search={(prev) => ({ ...prev, bgl: mode === "dark" ? 1 : 2 })}
      />
      <RouterTabButton
        to="/stats"
        search={{ lq: "", lo: 0, ll: 100 }}
        value="stats"
        label={t("label.statistics")}
      />
      <RouterTabButton to="/upload" label={t("label.upload")} value="upload" />
    </Styles>
  );
}

const Styles = styled(Tabs)`
  background-color: ${({ theme }) => theme.palette.background.paper};
  color: ${({ theme }) =>
    theme.palette.getContrastText(theme.palette.background.paper)};
  & > .MuiTabs-scroller {
    & > .MuiTabs-indicator {
      background-color: ${({ theme }) =>
        alpha(theme.palette.secondary.main, 0.75)};
    }
    & > .MuiTabs-list > .MuiTab-root {
      color: ${({ theme }) =>
        theme.palette.getContrastText(theme.palette.background.paper)};

      &.Mui-selected {
        color: ${({ theme }) => alpha(theme.palette.secondary.main, 0.75)};
        font-weight: 700;
      }
    }
  }
  box-shadow: ${({ theme }) => theme.shadows[2]};
` as unknown as typeof Tabs;
