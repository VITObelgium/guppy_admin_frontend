import { useTranslation } from "react-i18next";

import { useMatchRoute } from "@tanstack/react-router";

import { RouterTabButton } from "@/components/router/RouterTabButton";
import { Tabs, TabsList } from "@/components/ui/tabs";

import { useTheme } from "@/context/ThemeContext";

export function AppNavigation() {
  const { t } = useTranslation();
  const { theme: mode } = useTheme();
  const matchRoute = useMatchRoute();
  const activeTab = matchRoute({
    to: "/layers",
    fuzzy: true,
    includeSearch: false,
  })
    ? "layers"
    : matchRoute({ to: "/maps", fuzzy: true, includeSearch: false })
      ? "maps"
      : null;

  return (
    <nav className="mt-14 border-b bg-card text-card-foreground shadow-sm min-[600px]:mt-16 max-[600px]:landscape:mt-12">
      <Tabs value={activeTab}>
        <TabsList variant="line" className="h-12 px-2 sm:px-4">
          <RouterTabButton
            to="/layers"
            search={{ lq: "", lo: 0, ll: 100 }}
            value="layers"
          >
            {t("label.layers", { defaultValue: "Layers" })}
          </RouterTabButton>
          <RouterTabButton
            to="/maps"
            search={(prev) => ({
              ...prev,
              bgl: mode === "dark" ? 1 : 2,
              sl: [],
            })}
            value="maps"
          >
            {t("label.map", { defaultValue: "Map" })}
          </RouterTabButton>
        </TabsList>
      </Tabs>
    </nav>
  );
}
