import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useNavigate } from "@tanstack/react-router";

import logo from "assets/guppy-logo-circle.svg";

import { Button } from "@/components/ui/button";

import { useTheme } from "@/context/ThemeContext";

export function Header() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { theme: mode, toggle: setThemeMode } = useTheme();

  function onToggleTheme() {
    setThemeMode();
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, bgl: mode === "light" ? 1 : 2 }),
    });
  }

  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-4 bg-shell px-4 text-shell-foreground shadow-sm min-[600px]:h-16 min-[600px]:px-6 max-[600px]:landscape:h-12">
      <img src={logo} alt="" width={30} height={30} className="rounded-full" />
      <span className="flex-1">
        {t("title.globalTitle", { defaultValue: "Guppy admin" })}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t("label.darkMode", { defaultValue: "Dark mode" })}
        aria-pressed={mode === "dark"}
        className="hover:bg-shell-foreground/10 hover:text-shell-foreground"
        onClick={onToggleTheme}
      >
        {mode === "light" ? (
          <Moon aria-hidden="true" className="fill-none" />
        ) : (
          <Sun aria-hidden="true" className="fill-none" />
        )}
      </Button>
    </header>
  );
}
