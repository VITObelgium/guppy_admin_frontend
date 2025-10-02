import { Suspense } from "react";
import { CircularProgress } from "@mui/material";
import { ErrorBoundary } from "react-error-boundary";

import { useTranslation } from "react-i18next";
import { Outlet } from "@tanstack/react-router";

import { PageBase } from "layout/PageBase";
import { LabeledRetryErrorFallback } from "components/boundary/LabeledRetryErrorFallback";
import { Footer } from "components/layout/Footer";
import { Header } from "components/layout/Header";
import { AppNavigation } from "components/navigation/AppNavigation";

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
            <PageBase>
              <CircularProgress />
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
