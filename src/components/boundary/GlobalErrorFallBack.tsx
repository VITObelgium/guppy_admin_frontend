import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import axios from "axios";
import type { FallbackProps } from "react-error-boundary";
import JSONPretty from "react-json-pretty";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Props extends FallbackProps {}

export function GlobalErrorFallBack(props: Props) {
  const { error, resetErrorBoundary } = props;
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(true);
  const detailsId = useId();
  const runtimeError =
    error instanceof Error ? error : new Error(String(error));

  return (
    <Card className="m-6 max-h-[calc(100dvh-3rem)] max-w-[90vw] gap-4 overflow-auto md:max-w-[70vw]">
      <header className="flex items-start gap-3 px-6">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-xl"
        >
          😕
        </span>
        <div>
          <h1 className="text-2xl font-semibold">
            {t("label.somethingWentWrong", {
              defaultValue: "Oops, something went wrong",
            })}
          </h1>
          <p className="text-muted-foreground">
            {t("label.tryAgainAndOtherOptions", {
              defaultValue: "Try again with other options",
            })}
          </p>
        </div>
      </header>
      <div className="flex flex-wrap gap-2 px-6">
        <Button type="button" onClick={() => resetErrorBoundary()}>
          {t("label.tryAgain", { defaultValue: "Try again" })}
        </Button>
        <Button
          type="button"
          variant="outline"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded(!expanded)}
        >
          {t("label.errorDetails", { defaultValue: "Error details" })}
        </Button>
      </div>
      <section
        id={detailsId}
        hidden={!expanded}
        className="bg-destructive/10 px-6 py-4 text-destructive [&_pre]:wrap-anywhere [&_pre]:whitespace-pre-wrap"
      >
        {axios.isAxiosError(error) ? (
          <JSONPretty data={JSON.stringify(error.response)} />
        ) : (
          <dl className="grid gap-2">
            <dt className="font-semibold">
              {t("label.name", { defaultValue: "Name" })}
            </dt>
            <dd>
              <JSONPretty data={runtimeError.name} />
            </dd>
            <dt className="font-semibold">
              {t("label.message", { defaultValue: "Message" })}
            </dt>
            <dd>
              <JSONPretty data={runtimeError.message} />
            </dd>
            <dt className="font-semibold">
              {t("label.stacktrace", { defaultValue: "Stacktrace" })}
            </dt>
            <dd>
              <JSONPretty data={runtimeError.stack} />
            </dd>
          </dl>
        )}
      </section>
    </Card>
  );
}
