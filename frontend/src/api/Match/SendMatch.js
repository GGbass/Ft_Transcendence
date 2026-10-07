import { apiUrl } from "../../lib/serviceOrigins";
import { getCsrfToken } from "../auth";

/** POST a finished match (the game server's GameResult JSON) to Laravel. */
export async function sendMatchResult(matchResult) {
	const xsrfToken = await getCsrfToken();

	const response = await fetch(apiUrl("/api/match-history"), {
		method: "POST",
		credentials: "include",
		headers: {
			Accept: "application/json",
			"Content-Type": "application/json",
			"X-XSRF-TOKEN": xsrfToken,
		},
		body: JSON.stringify(matchResult),
	});

	const payload = await response.json().catch(() => null);

	if (!response.ok) {
		throw Object.assign(
			new Error(payload?.message || "Failed to send match result"),
			{ payload, status: response.status },
		);
	}

	return payload;
}
