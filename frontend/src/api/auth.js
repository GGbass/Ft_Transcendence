import { apiUrl } from "../lib/serviceOrigins";

export async function loginApi({ email, password })
{
  const response = await fetch(apiUrl("/api/login"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // include cookies if server sets httpOnly cookie
    body: JSON.stringify({ email, password }),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok)
    throw Object.assign(new Error(payload?.message || "Login failed"), {
      payload,
      status: response.status,
    });
  return (payload);
}

export async function logoutApi()
{
  await fetch(apiUrl("/api/logout"), {
    method: "POST",
    credentials: "include",
  });
}

export async function getProfileApi()
{
  const res = await fetch(apiUrl("/api/profile"), { credentials: "include" });
  if (!res.ok) throw new Error("Failed to fetch profile");
  return res.json();
}
