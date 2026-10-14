import lastMatchSeed from "./LastMatch.json";
import matchHistorySeed from "./MatchHistory.json";

const LAST_MATCH_KEY = "last-match-result";
const MATCH_HISTORY_KEY = "match-history";
const LAST_MATCH_EVENT = "last-match-updated";
const MATCH_HISTORY_EVENT = "match-history-updated";

function emitMatchEvent(eventName, detail) {
	window.dispatchEvent(new CustomEvent(eventName, { detail }));
}

function readStoredJson(key, fallbackValue) {
	try {
		const rawValue = window.localStorage.getItem(key);

		if (!rawValue) {
			return fallbackValue;
		}

		return JSON.parse(rawValue);
	} catch {
		return fallbackValue;
	}
}

function writeStoredJson(key, value) {
	try {
		window.localStorage.setItem(key, JSON.stringify(value));
		return true;
	} catch {
		return false;
	}
}

export function getStoredLastMatch() {
	return readStoredJson(LAST_MATCH_KEY, lastMatchSeed);
}

export function getStoredLastMatchJson() {
	return JSON.stringify(getStoredLastMatch(), null, 2);
}

export function saveStoredLastMatch(match) {
	const didSave = writeStoredJson(LAST_MATCH_KEY, match);
	emitMatchEvent(LAST_MATCH_EVENT, match);
	return didSave;
}

export function subscribeToLastMatch(listener) {
	function handleEvent(event) {
		listener(event.detail);
	}

	window.addEventListener(LAST_MATCH_EVENT, handleEvent);
	return () => window.removeEventListener(LAST_MATCH_EVENT, handleEvent);
}

export function getStoredMatchHistory() {
	const fallbackHistory = Array.isArray(matchHistorySeed)
		? matchHistorySeed
		: [];
	const storedHistory = readStoredJson(MATCH_HISTORY_KEY, fallbackHistory);

	return Array.isArray(storedHistory) ? storedHistory : fallbackHistory;
}

export function getStoredMatchHistoryJson() {
	return JSON.stringify(getStoredMatchHistory(), null, 2);
}

export function saveStoredMatchHistory(matches) {
	const normalizedMatches = Array.isArray(matches) ? matches : [];
	const didSave = writeStoredJson(MATCH_HISTORY_KEY, normalizedMatches);
	emitMatchEvent(MATCH_HISTORY_EVENT, normalizedMatches);
	return didSave;
}

export function subscribeToMatchHistory(listener) {
	function handleEvent(event) {
		listener(event.detail);
	}

	window.addEventListener(MATCH_HISTORY_EVENT, handleEvent);
	return () => window.removeEventListener(MATCH_HISTORY_EVENT, handleEvent);
}
