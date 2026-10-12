function toSafeNumber(value, fallback = 0) {
	const parsedValue = Number(value);

	return Number.isFinite(parsedValue) ? parsedValue : fallback;
}

function padNumber(value) {
	return String(value).padStart(2, "0");
}

function formatTimestamp(timestamp) {
	const date = new Date(timestamp);

	return [
		date.getFullYear(),
		padNumber(date.getMonth() + 1),
		padNumber(date.getDate()),
	].join("-") +
		` ${padNumber(date.getHours())}:${padNumber(date.getMinutes())}`;
}

function formatDuration(durationMs) {
	const totalSeconds = Math.max(0, Math.floor(durationMs / 1000));
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;

	if (hours > 0) {
		return `${padNumber(hours)}:${padNumber(minutes)}:${padNumber(seconds)}`;
	}

	return `${padNumber(minutes)}:${padNumber(seconds)}`;
}

function normalizePlayer(player) {
	return {
		userId: player.userId ?? null,
		username: player.username ?? "Unknown player",
		hero: player.hero ?? "",
		kills: toSafeNumber(player.kills),
		deaths: toSafeNumber(player.deaths),
		team: player.team ?? null,
		won: Boolean(player.won),
		isSelf: Boolean(player.isSelf),
	};
}

function resolveMatchResult(players) {
	const selfPlayer = players.find((player) => player.isSelf) ?? null;

	if (!selfPlayer) {
		return "draw";
	}

	if (selfPlayer.won) {
		return "win";
	}

	return players.some((player) => player.won) ? "loss" : "draw";
}

function buildMatchId(matchResult, endedAt) {
	const baseStart = toSafeNumber(matchResult.start, endedAt);
	const safeMap = String(matchResult.map ?? "unknown-map")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");

	return `match-${baseStart}-${safeMap}`;
}

export function normalizeMatchResult(matchResult, endedAt = Date.now()) {
	const startedAt = toSafeNumber(matchResult?.start, endedAt);
	const safeEndedAt = toSafeNumber(endedAt, Date.now());
	const durationMs = Math.max(0, safeEndedAt - startedAt);
	const players = Array.isArray(matchResult?.players)
		? matchResult.players.map(normalizePlayer)
		: [];
	const self = players.find((player) => player.isSelf) ?? null;
	const result = resolveMatchResult(players);
	const id = buildMatchId(matchResult ?? {}, safeEndedAt);

	return {
		id,
		matchId: id,
		start: startedAt,
		startedAt,
		startedAtIso: new Date(startedAt).toISOString(),
		endedAt: safeEndedAt,
		endedAtIso: new Date(safeEndedAt).toISOString(),
		date: formatTimestamp(safeEndedAt),
		timestamp: formatTimestamp(safeEndedAt),
		durationMs,
		duration: formatDuration(durationMs),
		mode: String(matchResult?.mode ?? ""),
		map: String(matchResult?.map ?? ""),
		numPlayers: toSafeNumber(matchResult?.numPlayers),
		result,
		self,
		players,
		gameResult: {
			start: startedAt,
			mode: String(matchResult?.mode ?? ""),
			map: String(matchResult?.map ?? ""),
			numPlayers: toSafeNumber(matchResult?.numPlayers),
			players,
		},
	};
}
