import { apiUrl } from "../../lib/serviceOrigins";
import { getCsrfToken } from "../auth";
import { refreshMatchHistory } from "./MatchHistory";
import { saveStoredLastMatch } from "./matchStorage";
import { normalizeMatchResult } from "./normalizeMatchResult";

/** POST a finished match (raw game result + normalized summary fields) to Laravel. */
export async function sendMatchResult(matchResult) {
	const xsrfToken = await getCsrfToken();
	const payloadToSend = normalizeMatchResult(matchResult);
	saveStoredLastMatch(payloadToSend);

	const response = await fetch(apiUrl("/api/match-history"), {
		method: "POST",
		credentials: "include",
		headers: {
			Accept: "application/json",
			"Content-Type": "application/json",
			"X-XSRF-TOKEN": xsrfToken,
		},
		body: JSON.stringify(payloadToSend),
	});

	const payload = await response.json().catch(() => null);

	if (!response.ok) {
		throw Object.assign(
			new Error(payload?.message || "Failed to send match result"),
			{ payload, status: response.status },
		);
	}

	const matches = await refreshMatchHistory().catch((error) => {
		console.warn("Could not refresh match history after saving match:", error);
		return null;
	});

	return {
		payload,
		savedMatch: payloadToSend,
		matches,
	};
}
