import { QueryClient } from "@tanstack/react-query";

import { t } from "i18next";
import { toast } from "sonner";

import { QUERY_STALE_TIME } from "@/config/constants";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: QUERY_STALE_TIME,
    },
    mutations: {
      onError: (err) => {
        toast.error(t("error.failedToSave", { defaultValue: err.message }));
      },
    },
  },
});
