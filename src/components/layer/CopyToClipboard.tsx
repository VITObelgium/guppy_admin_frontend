import { useState } from "react";
import { Check, CopyAll } from "@mui/icons-material";
import { IconButton, Tooltip, type IconButtonProps } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";

interface Props extends IconButtonProps {
  copyText: string;
  tooltip: string;
}

const variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: { opacity: 1, scale: 1 },
};

export function CopyToClipboard(props: Props) {
  const { copyText, tooltip, size, ...buttonProps } = props;
  const [copied, setCopied] = useState(false);

  function onClick() {
    setTimeout(() => {
      setCopied(true);
      navigator.clipboard.writeText(copyText);
      setTimeout(() => setCopied(false), 650);
    }, 210);
  }

  if (!copyText) return null;
  return (
    <Tooltip title={tooltip}>
      <IconButton {...buttonProps} size={size} onClick={onClick}>
        <AnimatePresence mode="wait" initial={false}>
          {!copied ? (
            <motion.span
              key="copy"
              variants={variants}
              initial="hidden"
              animate="visible"
              exit="hidden"
            >
              <CopyAll fontSize={size} />
            </motion.span>
          ) : (
            <motion.span
              key="checkmark"
              variants={variants}
              initial="visible"
              animate="visible"
              exit="hidden"
            >
              <Check fontSize={size} />
            </motion.span>
          )}
        </AnimatePresence>
      </IconButton>
    </Tooltip>
  );
}
