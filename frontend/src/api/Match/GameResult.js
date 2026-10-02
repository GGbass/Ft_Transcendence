import { apiUrl } from "../../lib/serviceOrigins";

export async function getGameResults() {
	const response = await fetch(apiUrl("/api/match-history"), {
		credentials: "include",
		headers: {
			Accept: "application/json",
		},
	});

	const payload = await response.json().catch(() => null);

	if (!response.ok) {
		throw new Error(payload?.message || "Failed to load match history");
	}

	const matches = Array.isArray(payload) ? payload : payload?.matches;
	if (!Array.isArray(matches)) {
		throw new Error(
			"Match history response must be an array or contain a matches array",
		);
	}

	return matches;
}
