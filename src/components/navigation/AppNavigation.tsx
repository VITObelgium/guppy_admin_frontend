import { useMemo } from "react";
import { styled, Tabs } from "@mui/material";

import { useTranslation } from "react-i18next";
import { useLocation } from "@tanstack/react-router";

import { RouterTabButton } from "components/router/RouterTabButton";

export function AppNavigation() {
  const { t } = useTranslation();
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
      <RouterTabButton to="/maps" label={t("label.map")} value="maps" />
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
  background-color: ${({ theme }) => theme.palette.grey[100]};
  box-shadow: ${({ theme }) => theme.shadows[2]};
` as unknown as typeof Tabs;
