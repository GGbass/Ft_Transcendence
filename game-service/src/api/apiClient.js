const backendOrigin = (
  import.meta.env.VITE_BACKEND_ORIGIN?.trim() ||
  `${window.location.protocol}//${window.location.hostname}:8000`
).replace(/\/+$/, "");

export function apiUrl(path) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${backendOrigin}${normalizedPath}`;
}

function getXsrfToken() {
  const tokenCookie = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("XSRF-TOKEN="));

  return tokenCookie
    ? decodeURIComponent(tokenCookie.slice("XSRF-TOKEN=".length))
    : null;
}

export async function getCsrfToken() {
  const response = await fetch(apiUrl("/sanctum/csrf-cookie"), {
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error("Could not obtain the Laravel CSRF cookie");
  }

  const xsrfToken = getXsrfToken();
  if (!xsrfToken) {
    throw new Error("Laravel did not provide an XSRF-TOKEN cookie");
  }

  return xsrfToken;
}

export async function readResponse(response, errorMessage) {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || errorMessage);
  }
  return payload;
}
