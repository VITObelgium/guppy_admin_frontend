import axios from "axios";

import { userManager } from "@/context/auth/auth";
import "i18n";
import { setWorkerUrl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

export async function bootstrap() {
  console.log("Frontend version:", APP_VERSION);
  setWorkerUrl(workerUrl);
  applyTokenInterceptor();
}

async function applyTokenInterceptor() {
  axios.interceptors.request.use(async (config) => {
    const user = await userManager.getUser();
    if (user && !user.expired)
      if (user.access_token) {
        config.headers.Authorization = `Bearer ${user.access_token}`;
      }
    return config;
  });
}
