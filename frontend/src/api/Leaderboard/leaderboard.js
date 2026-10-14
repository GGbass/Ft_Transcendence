import { apiUrl } from "../lib/serviceOrigins";

export const getLeaderboard = async () => 
{
	const response = await fetch(`${apiUrl}/leaderboard`);
	if (!response.ok) {
		throw new Error("Failed to fetch leaderboard");
	}
	return response.json();
};