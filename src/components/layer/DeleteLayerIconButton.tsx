import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useDeleteLayer } from "hooks/layerHooks";
import { AnimatePresence, motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface Props extends ComponentProps<typeof Button> {
  name: string;
}

export function DeleteLayerIconButton(props: Props) {
  const {
    name,
    size = "icon",
    disabled,
    onClick: onParentClick,
    ...buttonProps
  } = props;
  const { t } = useTranslation();
  const [deleted, setDeleted] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { mutateAsync: remove, isPending } = useDeleteLayer(name);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  async function onClick(event: Parameters<NonNullable<Props["onClick"]>>[0]) {
    try {
      await remove();
    } catch {
      // Mutation failures are reported by the query client's error handler.
      return;
    }
    clearTimeout(resetTimer.current);
    setDeleted(true);
    resetTimer.current = setTimeout(() => setDeleted(false), 650);
    onParentClick?.(event);
  }

  return (
    <Button
      type="button"
      variant="ghost"
      aria-label={t("label.deleteLayer", {
        defaultValue: "Delete layer: {{name}}",
        name,
      })}
      {...buttonProps}
      disabled={disabled || isPending}
      aria-busy={isPending}
      onClick={onClick}
      size={size}
    >
      {isPending ? (
        <Spinner className="fill-none" aria-label={t("label.loading")} />
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={deleted ? "checkmark" : "delete"}
            className="inline-flex"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
          >
            {deleted ? (
              <Check className="fill-none" />
            ) : (
              <Trash2 className="fill-none" />
            )}
          </motion.span>
        </AnimatePresence>
      )}
    </Button>
  );
}
