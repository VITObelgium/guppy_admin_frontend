import {
  Suspense,
  useState,
  type Dispatch,
  type HTMLAttributes,
  type SetStateAction,
} from "react";
import { Search, VisibilityOffOutlined } from "@mui/icons-material";
import {
  Button,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Skeleton,
  styled,
  TextField,
} from "@mui/material";
import { useDebounce } from "@uidotdev/usehooks";
import { AnimatePresence, motion } from "motion/react";
import { ErrorBoundary } from "react-error-boundary";
import { useHotkeys } from "react-hotkeys-hook";

import { useTranslation } from "react-i18next";
import { useNavigate, useSearch } from "@tanstack/react-router";

import { useLayers } from "hooks/layerHooks";

import { cycleIndex } from "utils/ArrayUtils";
import { LabeledRetryErrorFallback } from "components/boundary/LabeledRetryErrorFallback";

interface Props extends HTMLAttributes<HTMLDivElement> {
  open: boolean;
  setOpen: (open: boolean) => void;
  query: string;
  setQuery: (query: string) => void;
}
const MotionListItem = motion.create(ListItem);
const modalVariants = {
  hidden: {
    opacity: 0,
    scale: 0.85,
    blur: 6,
    y: -10,
  },
  visible: {
    opacity: 1,
    scale: 1,
    blur: 0,
    y: 0,
  },
};

export function LayerSearchModal(props: Props) {
  const { setOpen, query, setQuery } = props;
  const { t } = useTranslation();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const deboundedQeuery = useDebounce(query, 300);
  useHotkeys(
    ["ctrl + k", "meta + k", "Escape"],
    (e) => {
      e.preventDefault();
      onClose();
    },
    { enableOnFormTags: ["INPUT"] }
  );

  function onClose() {
    setOpen(false);
    setQuery("");
  }

  return (
    <>
      <motion.div
        className="backdrop-blur fixed inset-0 z-[1300] bg-black/20"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{
          ease: "easeOut",
          duration: 0.07,
        }}
      />
      <Styles
        component={motion.div}
        className="popover-container"
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="hidden"
        square={false}
        elevation={4}
        transition={{
          ease: "easeOut",
          duration: 0.07,
        }}
      >
        <TextField
          size="medium"
          value={query}
          fullWidth
          autoFocus
          placeholder={t("label.whatAreYouLookingFor", {
            defaultValue: "What are you looking for?",
          })}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedIndex(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              onClose();
            }
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Button
                    size="small"
                    variant="text"
                    component="kbd"
                    className="kbc-button kbc-button-dark"
                    onClick={onClose}
                  >
                    <span>Esc</span>
                  </Button>
                </InputAdornment>
              ),
            },
          }}
        />

        <ErrorBoundary
          fallbackRender={(errorProps) => (
            <LabeledRetryErrorFallback
              {...errorProps}
              label={t("error.unableToFindLayers", {
                defaultValue: "Could not find any layers",
              })}
            />
          )}
        >
          <Suspense
            fallback={
              <List
                dense
                disablePadding
                sx={{ overflowY: "auto", maxHeight: "75dvh" }}
              >
                <ListItem>
                  <Skeleton width="100%" height="40px" />
                </ListItem>
                <ListItem>
                  <Skeleton width="100%" height="40px" />
                </ListItem>
                <ListItem>
                  <Skeleton width="100%" height="40px" />
                </ListItem>
                <ListItem>
                  <Skeleton width="100%" height="40px" />
                </ListItem>
              </List>
            }
          >
            <DataLoader
              query={deboundedQeuery}
              setSelectedIndex={setSelectedIndex}
              selectedIndex={selectedIndex}
            />
          </Suspense>
        </ErrorBoundary>
      </Styles>
    </>
  );
}

interface DataLoaderProps extends Pick<Props, "query"> {
  setSelectedIndex: Dispatch<SetStateAction<number>>;
  selectedIndex: number;
}

function DataLoader(props: DataLoaderProps) {
  const { query, setSelectedIndex, selectedIndex } = props;
  const { t } = useTranslation();
  const { sl } = useSearch({ from: "/_layout/maps/" });
  const navigate = useNavigate();
  const { data: layers } = useLayers({
    filter: query,
    offset: 0,
    limit: 15,
  });

  useHotkeys(
    ["ArrowDown", "ArrowUp"],
    (e) => {
      e.preventDefault();
      setSelectedIndex((prev) =>
        cycleIndex(
          layers.data.length,
          prev,
          e.key === "ArrowDown" ? "down" : "up"
        )
      );
    },
    { enableOnFormTags: ["INPUT"] }
  );

  useHotkeys(
    "Enter",
    (e) => {
      e.preventDefault();
      if (selectedIndex >= 0) {
        const l = layers.data[selectedIndex];
        navigate({
          to: ".",
          search: (prev) => ({
            ...prev,
            sl: (prev.sl || []).includes(l.id)
              ? [...(prev.sl || []).filter((id) => id !== l.id)]
              : [...(prev.sl || []), l.id],
          }),
        });
      }
    },
    { enableOnFormTags: ["INPUT"] }
  );

  return (
    <List dense disablePadding>
      <AnimatePresence>
        {(layers.data || []).length === 0 && (
          <ListItem>
            <ListItemText
              primary={t("error.unableToFindLayers", {
                defaultValue: "Could not find any layers",
              })}
            />
          </ListItem>
        )}
        {(layers.data || []).map((l, index) => (
          <MotionListItem
            className={selectedIndex === index ? "Mui-selected" : ""}
            key={l.id}
            layout
            secondaryAction={
              sl.includes(l.id) && (
                <IconButton
                  size="small"
                  edge="end"
                  onClick={() =>
                    navigate({
                      to: ".",
                      search: (prev) => ({
                        ...prev,
                        sl: (prev.sl || []).includes(l.id)
                          ? [...(prev.sl || []).filter((id) => id !== l.id)]
                          : [...(prev.sl || []), l.id],
                      }),
                    })
                  }
                >
                  <VisibilityOffOutlined fontSize="small" />
                </IconButton>
              )
            }
          >
            <ListItemButton
              ref={(ref) => {
                if (selectedIndex === index)
                  ref?.scrollIntoView({
                    block: "nearest",
                  });
              }}
              onClick={() =>
                navigate({
                  to: ".",
                  search: (prev) => ({
                    ...prev,
                    sl: (prev.sl || []).includes(l.id)
                      ? [...(prev.sl || []).filter((id) => id !== l.id)]
                      : [...(prev.sl || []), l.id],
                  }),
                })
              }
            >
              <ListItemText primary={l.effectiveLabel} />
            </ListItemButton>
          </MotionListItem>
        ))}
      </AnimatePresence>
    </List>
  );
}

const Styles = styled(Paper)`
  border-radius: ${({ theme }) => theme.spacing(1.5)};

  &.popover-container {
    position: fixed;
    top: 10dvw;
    left: 20dvw;
    right: 20dvw;
    max-height: 60dvh;
    display: grid;
    grid-template-rows: auto 1fr;
    grid-template-columns: 1fr;
    z-index: ${({ theme }) => theme.zIndex.modal + 1};

    & > .MuiList-root {
      overflow-y: auto;
    }
    .MuiListItem-root.Mui-selected {
      background-color: ${({ theme }) => theme.palette.primary.light};
    }
  }

  .MuiTextField-root {
    margin-bottom: ${({ theme }) => theme.spacing(1)};
    .MuiInputBase-root {
      padding: ${({ theme }) => theme.spacing(0.5, 4)};
      fieldset {
        border: none;
        border-radius: 0;
        border-bottom: 1px solid ${({ theme }) => theme.palette.primary.light};
      }
      &.Mui-focused fieldset {
        border-bottom: 1px solid ${({ theme }) => theme.palette.primary.light};
      }
    }
  }
` as typeof Paper;
