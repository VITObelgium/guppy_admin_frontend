import { type User, UserManager, WebStorageStateStore } from "oidc-client-ts";

export const userManager = new UserManager({
  authority: import.meta.env.VITE_OIDC_AUTHORITY,
  client_id: import.meta.env.VITE_OIDC_CLIENT_ID,

  redirect_uri: `${window.location.origin}/auth/callback`,
  post_logout_redirect_uri: window.location.origin,
  response_type: "code",
  scope: "openid profile email",

  userStore: new WebStorageStateStore({
    store: window.sessionStorage,
  }),

  automaticSilentRenew: true,
  monitorSession: false,
});

let renewalPromise: Promise<User | null> | null = null;

export async function getCurrentUser(): Promise<User | null> {
  const user = await userManager.getUser();
  if (!user) return null;
  if (!user.expired) return user;

  renewalPromise ??= renewUser();

  try {
    return await renewalPromise;
  } finally {
    renewalPromise = null;
  }
}

async function renewUser(): Promise<User | null> {
  try {
    return await userManager.signinSilent();
  } catch {
    await userManager.removeUser();
    return null;
  }
}
