import { apiUrl } from "../../lib/serviceOrigins";

export async function getLeaderboard() {
	const response = await fetch(
		apiUrl("/api/leaderboard"),
		{
			credentials: "include",
			headers: {
				Accept: "application/json",
			},
		}
	);

	const payload = await response
		.json()
		.catch(() => null);

	if (!response.ok) {
		throw new Error(
			payload?.message ||
			"Failed to fetch leaderboard"
		);
	}

	return payload.players ?? [];
}