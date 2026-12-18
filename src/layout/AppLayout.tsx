import { Suspense } from "react";
import { useTranslation } from "react-i18next";

import { Outlet } from "@tanstack/react-router";

import { LabeledRetryErrorFallback } from "components/boundary/LabeledRetryErrorFallback";
import { Footer } from "components/layout/Footer";
import { Header } from "components/layout/Header";
import { AppNavigation } from "components/navigation/AppNavigation";
import { PageBase } from "layout/PageBase";
import { ErrorBoundary } from "react-error-boundary";

import { Spinner } from "@/components/ui/spinner";

export function AppLayout() {
  const { t } = useTranslation();
  return (
    <>
      <Header />
      <AppNavigation />
      <ErrorBoundary
        fallbackRender={(errorProps) => (
          <PageBase>
            <LabeledRetryErrorFallback
              {...errorProps}
              label={t("error.oopsSomethingWentWrong", {
                defaultValue: "Oops! Something went wrong.",
              })}
            />
          </PageBase>
        )}
      >
        <Suspense
          fallback={
            <PageBase className="grid place-items-center">
              <Spinner aria-label={t("label.loading")} />
            </PageBase>
          }
        >
          <Outlet />
        </Suspense>
      </ErrorBoundary>
      <Footer />
    </>
  );
}
