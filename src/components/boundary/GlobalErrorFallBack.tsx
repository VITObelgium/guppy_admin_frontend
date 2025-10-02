import { useState } from "react";
import {
  alpha,
  Avatar,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Collapse,
  Grid,
  styled,
  Typography,
} from "@mui/material";
import axios from "axios";
import { FallbackProps } from "react-error-boundary";
import JSONPretty from "react-json-pretty";

import { useTranslation } from "react-i18next";

export function GlobalErrorFallBack(props: FallbackProps) {
  const { error, resetErrorBoundary } = props;
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(true);

  return (
    <StyledCard>
      <CardHeader
        avatar={<Avatar>😕</Avatar>}
        title={
          <Typography variant="h4" component="h1">
            {t("label.somethingWentWrong", {
              defaultValue: "Oops, something went wrong",
            })}
          </Typography>
        }
        subheader={
          <Typography variant="body1" component="p">
            {t("label.tryAgainAndOtherOptions", {
              defaultValue: "Try again with other options",
            })}
          </Typography>
        }
      />
      <CardActions>
        <Button onClick={() => resetErrorBoundary()} color="primary">
          {t("label.tryAgain", {
            defaultValue: "Try again",
          })}
        </Button>
        <Button onClick={() => setExpanded(!expanded)}>
          {t("label.errorDetails", {
            defaultValue: "Error details",
          })}
        </Button>
      </CardActions>
      <Collapse in={expanded} timeout="auto">
        <CardContent className="error-details">
          {axios.isAxiosError(error) && (
            <JSONPretty data={JSON.stringify(error.response)} />
          )}
          {!axios.isAxiosError(error) && (
            <Grid container spacing={1}>
              <Typography variant="h5" className="detail-title">
                {t("label.name", {
                  defaultValue: "Name",
                })}
              </Typography>
              <JSONPretty data={error.name} />
              <Typography variant="h5" className="detail-title">
                {t("label.message", {
                  defaultValue: "Message",
                })}
              </Typography>
              <JSONPretty data={error.message} />
              <Typography variant="h5" className="detail-title">
                {t("label.stacktrace", {
                  defaultValue: "Stacktrace",
                })}
              </Typography>
              <JSONPretty data={error.stack} />
            </Grid>
          )}
        </CardContent>
      </Collapse>
    </StyledCard>
  );
}

const StyledCard = styled(Card)`
  margin: ${({ theme }) => theme.spacing(3, "auto")};
  ${({ theme }) => theme.breakpoints.up("md")} {
    max-width: 70vw;
  }
  ${({ theme }) => theme.breakpoints.up("xs")} {
    max-width: 90vw;
  }

  height: fit-content;
  max-height: calc(100vh - ${({ theme }) => theme.spacing(5)});
  overflow: auto;

  .error-details {
    background-color: ${({ theme }) => alpha(theme.palette.error.main, 0.1)};
    color: ${({ theme }) => theme.palette.error.main};

    & pre {
      overflow-wrap: break-word;
      word-wrap: break-word;
      word-break: break-all;
      word-break: break-word;
      white-space: pre-wrap;
      hyphens: auto;
    }
  }
  .detail-title {
    color: ${({ theme }) => alpha(theme.palette.error.main, 0.5)};
  }
`;
