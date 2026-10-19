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

export const BACKEND_ORIGIN = resolveOrigin(
  import.meta.env.VITE_BACKEND_ORIGIN ??
    import.meta.env.VITE_API_BASE ??
    import.meta.env.VITE_API_URL,
  8000,
);

const GAME_FRONTEND_BASE = resolveOrigin(
  import.meta.env.VITE_GAME_FRONTEND_ORIGIN,
  8080,
);
export const GAME_FRONTEND_ORIGIN = new URL(GAME_FRONTEND_BASE).origin;

export function apiUrl(path) {
  return `${BACKEND_ORIGIN}${normalizePath(path)}`;
}

export function gameFrontendUrl(path = "/") {
  return `${GAME_FRONTEND_BASE}${normalizePath(path)}`;
}
