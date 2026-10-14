import { apiUrl, getCsrfToken, readResponse } from "../apiClient";

function unwrapProfile(payload) {
  return payload?.profile ?? payload?.user ?? payload;
}

/** Fetch the signed-in profile. The backend response may be a profile or { user/profile }. */
export async function getProfile() {
  const response = await fetch(apiUrl("/api/profile"), {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  return unwrapProfile(await readResponse(response, "Failed to load profile"));
}

/** Update the signed-in user's profile fields. */
export async function updateProfile(profileChanges) {
  const xsrfToken = await getCsrfToken();
  const response = await fetch(apiUrl("/api/profile"), {
    method: "PATCH",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "X-XSRF-TOKEN": xsrfToken,
    },
    body: JSON.stringify(profileChanges),
  });
  return unwrapProfile(
    await readResponse(response, "Failed to update profile"),
  );
}
