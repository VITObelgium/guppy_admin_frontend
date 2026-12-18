import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useTranslation } from "react-i18next";

import { AnimatePresence, motion } from "motion/react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Props extends Omit<ComponentProps<typeof Button>, "size"> {
  copyText: string;
  tooltip: string;
  size?: "icon" | "icon-sm" | "small";
}

export function CopyToClipboard(props: Props) {
  const { copyText, tooltip, size = "icon", ...buttonProps } = props;
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  async function onClick() {
    try {
      await navigator.clipboard.writeText(copyText);
    } catch (error) {
      console.error("Unable to copy to clipboard", error);
      return;
    }
    clearTimeout(resetTimer.current);
    setCopied(true);
    resetTimer.current = setTimeout(() => setCopied(false), 650);
  }

  if (!copyText) return null;

  const button = (
    <Button
      type="button"
      variant="ghost"
      aria-label={tooltip || t("label.copy", { defaultValue: "Copy" })}
      {...buttonProps}
      size={size === "small" ? "icon-sm" : size}
      onClick={onClick}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={copied ? "checkmark" : "copy"}
          className="inline-flex"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
        >
          {copied ? (
            <Check className="fill-none" />
          ) : (
            <Copy className="fill-none" />
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  );

  return tooltip ? (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  ) : (
    button
  );
}
