import { GAME_FRONTEND_ORIGIN } from "../../lib/serviceOrigins";
import { normalizeMatchResult } from "./normalizeMatchResult";
import {
	getStoredLastMatch,
	getStoredLastMatchJson,
	saveStoredLastMatch,
	subscribeToLastMatch,
} from "./matchStorage";

export function getLastMatch() {
	return getStoredLastMatch();
}

export function getLastMatchJson() {
	return getStoredLastMatchJson();
}

function saveLastMatch(result) {
	const normalizedResult = normalizeMatchResult(result);
	saveStoredLastMatch(normalizedResult);
	return normalizedResult;
}

/** Listen for the result the game iframe posts when a match ends; returns a cleanup function. */
export function listenForLastMatch(onResult) {
	function handleMessage(event) {
		if (event.origin !== GAME_FRONTEND_ORIGIN) return;
		if (event.data?.type !== "match-result") return;

		const normalizedResult = saveLastMatch(event.data.result);
		onResult(normalizedResult);
	}

	window.addEventListener("message", handleMessage);
	return () => window.removeEventListener("message", handleMessage);
}

export function listenForStoredLastMatch(onResult) {
	return subscribeToLastMatch(onResult);
}
