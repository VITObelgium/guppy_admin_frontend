import { Link, styled, Toolbar, ToolbarProps, Typography } from "@mui/material";

import { useTranslation } from "react-i18next";

interface Props extends ToolbarProps {}

export function Footer(props: Props) {
  const { t } = useTranslation();

  return (
    <Styles variant="small" component="footer" {...props}>
      <Typography variant="small" className="space-between">
        {t("label.appVersion", {
          version: APP_VERSION || "?",
          defaultValue: "App version: {{version}}",
        })}
      </Typography>
      <Typography variant="small" className="space-between">
        {t("label.latestRelease", {
          defaultValue: "Latest release: {{date}}",
          date: APP_RELEASE_DATE
            ? new Date(APP_RELEASE_DATE).toLocaleString()
            : t("label.unableToFetchReleaseDate"),
        })}
      </Typography>
      <Typography
        variant="small"
        component={Link}
        href="https://vito.be"
        target="_blank"
        rel="noopener norefferer"
        className="align-right italic"
      >
        {t("label.confidential", { defaultValue: "Confidential" })}
      </Typography>
      &nbsp;&nbsp;•&nbsp;&nbsp;
      <Typography variant="small">
        {t("label.copyrightVITO", {
          defaultValue: "© {{year}} VITO",
          year: new Date().getFullYear(),
        })}
      </Typography>
    </Styles>
  );
}

const Styles = styled(Toolbar)`
  background-color: ${({ theme }) => theme.palette.primary.main};

  &,
  & > .MuiTypography-root {
    color: ${({ theme }) =>
      theme.palette.getContrastText(theme.palette.primary.main)};
  }
  .align-right {
    margin-left: auto;
  }
  .italic {
    font-style: italic;
  }
  .space-between + .space-between {
    margin-left: ${({ theme }) => theme.spacing(4)};
  }
` as unknown as typeof Toolbar;
