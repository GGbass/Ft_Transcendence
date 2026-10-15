import { apiUrl } from "../../lib/serviceOrigins";
import { FAKE_MATCHES } from "./FakeMatches";
import { getStoredMatchHistory, saveStoredMatchHistory } from "./matchStorage";

function resolveMatchesFromPayload(payload) {
	const matches = Array.isArray(payload)
		? payload
		: payload?.matches ??
			payload?.data ??
			payload?.matchHistory ??
			payload?.match_history;

	if (!Array.isArray(matches)) {
		throw new Error(
			"Match history response must be an array or contain a matches/data array",
		);
	}

	return matches;
}

export async function fetchMatchHistorySnapshot() {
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

	return {
		payload,
		matches: resolveMatchesFromPayload(payload),
	};
}

export async function fetchMatchHistoryFromBackend() {
	const snapshot = await fetchMatchHistorySnapshot();
	return snapshot.matches;
}

export async function refreshMatchHistory() {
	const snapshot = await fetchMatchHistorySnapshot();
	saveStoredMatchHistory(snapshot.matches);
	return snapshot.matches;
}

export async function getGameResults() 
{
	try {
		const matches = await refreshMatchHistory();
		return matches.length > 0 ? matches : getStoredMatchHistory();
	} catch (error) {
		const cachedMatches = getStoredMatchHistory();

		if (cachedMatches.length > 0) {
			console.warn("Using cached match history:", error);
			return cachedMatches;
		}

		console.warn("Using fake match history for testing:", error);
		return FAKE_MATCHES;
	}
}
