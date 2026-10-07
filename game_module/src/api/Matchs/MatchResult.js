import { apiUrl, getCsrfToken, readResponse } from "../apiClient";

const LOCAL_MATCH_HISTORY_KEY = "game-match-history";

function readLocalMatchHistory() {
  try {
    const savedHistory = window.localStorage.getItem(LOCAL_MATCH_HISTORY_KEY);
    const matches = savedHistory ? JSON.parse(savedHistory) : [];
    return Array.isArray(matches) ? matches : [];
  } catch {
    return [];
  }
}

function saveLocalMatchResult(matchResult) {
  try {
    const matches = readLocalMatchHistory();
    const matchId = matchResult.id ?? matchResult.matchId ?? matchResult.start;
    const updatedMatches = matchId
      ? matches.filter(
          (savedMatch) =>
            (savedMatch.id ?? savedMatch.matchId ?? savedMatch.start) !==
            matchId,
        )
      : matches;
    updatedMatches.unshift(matchResult);
    window.localStorage.setItem(
      LOCAL_MATCH_HISTORY_KEY,
      JSON.stringify(updatedMatches),
    );
    return true;
  } catch {
    return false;
  }
}

/** Load backend history, falling back to locally saved results when unavailable or empty. */
export async function getMatchHistory() {
  try {
    const response = await fetch(apiUrl("/api/match-history"), {
      credentials: "include",
      headers: { Accept: "application/json" },
    });
    const payload = await readResponse(
      response,
      "Failed to load match history",
    );
    const matches = Array.isArray(payload) ? payload : payload?.matches;

    if (!Array.isArray(matches)) {
      throw new Error(
        "Match history response must be an array or contain matches",
      );
    }

    return matches.length > 0 ? matches : readLocalMatchHistory();
  } catch (error) {
    console.warn("Using locally saved match history:", error);
    return readLocalMatchHistory();
  }
}

/** Save a game-server GameResult locally first, then send it to Laravel. */
export async function saveMatchResult(matchResult) {
  const savedLocally = saveLocalMatchResult(matchResult);

  try {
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
    const backendResponse = await readResponse(
      response,
      "Failed to save match result",
    );
    return { savedLocally, sentToBackend: true, backendResponse };
  } catch (error) {
    console.warn(
      "Match result remains in local history; backend save failed:",
      error,
    );
    return { savedLocally, sentToBackend: false, error };
  }
}
