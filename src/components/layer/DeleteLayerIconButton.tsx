import { useState, type MouseEvent } from "react";
import { Check, Delete } from "@mui/icons-material";
import {
  CircularProgress,
  IconButton,
  styled,
  type IconButtonProps,
} from "@mui/material";
import { AnimatePresence, motion } from "motion/react";

import { useDeleteLayer } from "hooks/layerHooks";

interface Props extends IconButtonProps {
  name: string;
}

const variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: { opacity: 1, scale: 1 },
};

export function DeleteLayerIconButton(props: Props) {
  const {
    name,
    className,
    size,
    onClick: onParentClick,
    ...buttonProps
  } = props;
  const [deleted, setDeleted] = useState(false);
  const { mutateAsync: remove, isPending } = useDeleteLayer(name);

  async function onClick(e: MouseEvent<HTMLButtonElement>) {
    await remove();
    setDeleted(true);
    setTimeout(() => setDeleted(false), 650);

    if (onParentClick !== undefined) {
      onParentClick(e);
    }
  }

  return (
    <Styles
      {...buttonProps}
      className={`${className ?? ""} ${isPending ? "loading" : "stale"}`}
      onClick={onClick}
      size={size}
    >
      <AnimatePresence mode="wait" initial={false}>
        {!deleted ? (
          <motion.span
            key="copy"
            variants={variants}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            <Delete fontSize={size} />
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
      <CircularProgress />
    </Styles>
  );
}

const Styles = styled(IconButton)`
  position: relative;

  & > span {
    aspect-ratio: 1;
    height: 24px;
  }

  &.loading > .MuiCircularProgress-root {
    display: inline-flex;
  }
  & > .MuiCircularProgress-root {
    position: absolute;
    display: none;
  }
`;
