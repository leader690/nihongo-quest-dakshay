import { LESSONS } from "@/game/curriculum";

const SW_URL = "/sw.js";
const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const PROJECT_DEV_LABEL = /^project--[a-z0-9-]+-dev$/;
const LOVABLE_HOSTS = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];

function isUnder(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

/** Offline support is for the published app only: never in dev, previews or embedded frames. */
function shouldRefuse(): boolean {
  if (!import.meta.env.PROD) return true;
  try {
    if (window.self !== window.top) return true;
  } catch {
    return true;
  }
  if (new URLSearchParams(window.location.search).get("sw") === "off") return true;
  const host = window.location.hostname.toLowerCase();
  const label = host.split(".")[0] ?? "";
  if (LOVABLE_HOSTS.some((suffix) => host.endsWith(suffix))) {
    if (PREVIEW_LABEL.test(label) || PROJECT_DEV_LABEL.test(label)) return true;
  }
  return (
    isUnder(host, "lovableproject.com") ||
    isUnder(host, "lovableproject-dev.com") ||
    isUnder(host, "beta.lovable.dev")
  );
}

async function unregisterAppWorkers() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations
      .filter((r) => {
        const url = r.active?.scriptURL ?? r.waiting?.scriptURL ?? r.installing?.scriptURL ?? "";
        return url.endsWith(SW_URL);
      })
      .map((r) => r.unregister()),
  );
}

/** Saves every screen for offline use once the worker controls the page. */
async function warmPages(registration: ServiceWorkerRegistration) {
  const cache = await caches.open(`workbox-runtime-${registration.scope}`);
  const paths = new Set([
    window.location.pathname,
    "/",
    "/review",
    "/stats",
    "/settings",
    ...LESSONS.map((l) => `/lesson/${l.id}`),
  ]);
  await Promise.all(
    [...paths].map(async (path) => {
      try {
        if (await cache.match(path)) return;
        const response = await fetch(path, { credentials: "same-origin" });
        if (response.ok) await cache.put(path, response);
      } catch {
        // Offline or blocked: the page is cached the next time it is visited online.
      }
    }),
  );
}

export async function registerPwa() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    if (shouldRefuse()) {
      await unregisterAppWorkers();
      return;
    }
    const registration = await navigator.serviceWorker.register(SW_URL, { scope: "/" });
    await navigator.serviceWorker.ready;
    await warmPages(registration);
  } catch {
    // The app works without offline support.
  }
}
