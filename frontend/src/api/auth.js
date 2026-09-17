import { apiUrl } from "../lib/serviceOrigins";

function getCookie(name) {
    const cookies = document.cookie.split("; ");

    const cookie = cookies.find((row) =>
        row.startsWith(`${name}=`)
    );

    if (!cookie) {
        return null;
    }

    return decodeURIComponent(
        cookie.substring(name.length + 1)
    );
}

export async function loginApi({ email, password }) {
    // 1. Ask Laravel/Sanctum for CSRF + session cookies
    const csrfResponse = await fetch(
        apiUrl("/sanctum/csrf-cookie"),
        {
            method: "GET",
            credentials: "include",
            headers: {
                Accept: "application/json",
            },
        }
    );

    if (!csrfResponse.ok) {
        throw new Error(
            "Could not obtain CSRF cookie"
        );
    }

    // 2. Read XSRF-TOKEN created by Laravel
    const xsrfToken = getCookie("XSRF-TOKEN");

    if (!xsrfToken) {
        throw new Error(
            "XSRF-TOKEN cookie was not created"
        );
    }

    // 3. Login and send token in X-XSRF-TOKEN header
    const response = await fetch(
        apiUrl("/api/login"),
        {
            method: "POST",

            credentials: "include",

            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",

                "X-XSRF-TOKEN": xsrfToken,
            },

            body: JSON.stringify({
                email,
                password,
            }),
        }
    );

    const payload = await response
        .json()
        .catch(() => null);

    if (!response.ok) {
        throw Object.assign(
            new Error(
                payload?.message ||
                    "Login failed"
            ),
            {
                payload,
                status: response.status,
            }
        );
    }

    return payload;
}

export async function logoutApi() {
    const xsrfToken = getCookie("XSRF-TOKEN");

    await fetch(
        apiUrl("/api/logout"),
        {
            method: "POST",
            credentials: "include",

            headers: {
                Accept: "application/json",

                ...(xsrfToken && {
                    "X-XSRF-TOKEN": xsrfToken,
                }),
            },
        }
    );
}

export async function getProfileApi() {
    const response = await fetch(
        apiUrl("/api/user"),
        {
            credentials: "include",

            headers: {
                Accept: "application/json",
            },
        }
    );

    if (!response.ok) {
        throw new Error(
            "Failed to fetch user"
        );
    }

    const payload = await response.json();

    return payload.user;
}