/* const browserProtocol =
  typeof window !== "undefined" ? window.location.protocol : "http:";
const browserHostname =
  typeof window !== "undefined" ? window.location.hostname : "localhost";

function normalizeOrigin(origin) {
  return origin.replace(/\/+$/, "");
}

function normalizePath(path) {
  if (!path) {
    return "/";
  }

  return path.startsWith("/") ? path : `/${path}`;
}

function resolveOrigin(origin, fallbackPort) {
  const envOrigin = origin?.trim();

  if (envOrigin) {
    return normalizeOrigin(envOrigin);
  }

  return `${browserProtocol}//${browserHostname}:${fallbackPort}`;
}

export const BACKEND_ORIGIN = resolveOrigin(
  import.meta.env.VITE_BACKEND_ORIGIN ??
    import.meta.env.VITE_API_BASE ??
    import.meta.env.VITE_API_URL,
  8000,
);

export const GAME_FRONTEND_ORIGIN = resolveOrigin(
  import.meta.env.VITE_GAME_FRONTEND_ORIGIN,
  80,
);

export function apiUrl(path) {
  return `${BACKEND_ORIGIN}${normalizePath(path)}`;
}

export function gameFrontendUrl(path = "/") {
  return `${GAME_FRONTEND_ORIGIN}${normalizePath(path)}`;
}
 */

const browserProtocol =
  typeof window !== "undefined" ? window.location.protocol : "http:";
const browserHostname =
  typeof window !== "undefined" ? window.location.hostname : "localhost";

function normalizeOrigin(origin) {
  return origin.replace(/\/+$/, "");
}

function normalizePath(path) {
  if (!path) {
    return "/";
  }

  return path.startsWith("/") ? path : `/${path}`;
}

function resolveOrigin(origin, fallbackPort) {
  const envOrigin = origin?.trim();

  if (envOrigin) {
    return normalizeOrigin(envOrigin);
  }

  return `${browserProtocol}//${browserHostname}:${fallbackPort}`;
}

const browserOrigin =
  typeof window !== "undefined"
    ? window.location.origin
    : "https://localhost:8443";


export const BACKEND_ORIGIN = browserOrigin;

const GAME_FRONTEND_BASE = `${browserOrigin}/game`;

export const GAME_FRONTEND_ORIGIN = browserOrigin;

export const SITE_LANGUAGE_STORAGE_KEY = "site-language";
export const SITE_USERNAME_STORAGE_KEY = "site-username";

export function getStoredLanguageCode() {
  if (typeof window === "undefined") {
    return "en";
  }

  return (
    window.localStorage.getItem(SITE_LANGUAGE_STORAGE_KEY)?.trim() || "en"
  );
}

export function getStoredUsername() {
  if (typeof window === "undefined") {
    return "Player";
  }

  return (
    window.localStorage.getItem(SITE_USERNAME_STORAGE_KEY)?.trim() || "Player"
  );
}

export function apiUrl(path) {
  return `${BACKEND_ORIGIN}${normalizePath(path)}`;
}

export function gameFrontendUrl(path = "/", nickname = "") {
  const url = new URL(`${GAME_FRONTEND_BASE}${normalizePath(path)}`);
  url.searchParams.set("lang", getStoredLanguageCode());
  url.searchParams.set("nickname", nickname?.trim() || getStoredUsername());
  return url.toString();
}