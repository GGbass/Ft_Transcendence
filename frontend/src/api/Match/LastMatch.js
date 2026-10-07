import { GAME_FRONTEND_ORIGIN } from "../../lib/serviceOrigins";

const LAST_MATCH_KEY = "last-match-result";

export function getLastMatch() {
	try
	{
		const savedMatch = window.localStorage.getItem(LAST_MATCH_KEY);
		return savedMatch ? JSON.parse(savedMatch) : null;
	}
	catch
	{
		return null;
	}
}

function saveLastMatch(result) {
	try 
	{
		window.localStorage.setItem(LAST_MATCH_KEY, JSON.stringify(result));
	}
	catch
	{
		// storage unavailable: the result is still passed to onResult
	}
}

/** Listen for the result the game iframe posts when a match ends; returns a cleanup function. */
export function listenForLastMatch(onResult) {
	function handleMessage(event) {
		if (event.origin !== GAME_FRONTEND_ORIGIN) return;
		if (event.data?.type !== "match-result") return;

		saveLastMatch(event.data.result);
		onResult(event.data.result);
	}

	window.addEventListener("message", handleMessage);
	return () => window.removeEventListener("message", handleMessage);
}
