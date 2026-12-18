import type { ComponentPropsWithRef } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";

interface Props extends ComponentPropsWithRef<"footer"> {}

export function Footer({ className, ...props }: Props) {
  const { t } = useTranslation();

  return (
    <footer
      className={cn(
        "flex min-h-8 flex-none flex-wrap items-center gap-x-4 gap-y-1 bg-shell px-4 py-1 text-[0.65rem] font-light text-shell-foreground sm:gap-x-8 sm:px-6",
        className
      )}
      {...props}
    >
      <span>
        {t("label.appVersion", {
          version: APP_VERSION || "?",
          defaultValue: "App version: {{version}}",
        })}
      </span>
      <span>
        {t("label.latestRelease", {
          defaultValue: "Latest release: {{date}}",
          date: APP_RELEASE_DATE
            ? new Date(APP_RELEASE_DATE).toLocaleString()
            : t("label.unableToFetchReleaseDate"),
        })}
      </span>
      <span className="ml-auto inline-flex items-center gap-2">
        <a
          href="https://vito.be"
          target="_blank"
          rel="noopener noreferrer"
          className="italic underline"
        >
          {t("label.confidential", { defaultValue: "Confidential" })}
        </a>
        <span aria-hidden="true">•</span>
        {t("label.copyrightVITO", {
          defaultValue: "© {{year}} VITO",
          year: new Date().getFullYear(),
        })}
      </span>
    </footer>
  );
}
