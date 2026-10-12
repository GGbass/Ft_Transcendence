import "./MatchHistory.css";
import { useState } from "react";

function getMatchData(match) {
	return match.GameResult ?? match.gameResult ?? match;
}

function getMatchValue(match, upperKey, lowerKey, fallback = "-") {
	const data = getMatchData(match);
	return data[upperKey] ?? data[lowerKey] ?? fallback;
}

function renderMatchRow(match, index, labels) {
	const result = getMatchValue(match, "Result", "result", "");
	const normalizedResult = String(result).toLowerCase();
	const resultLabel =
		normalizedResult === "win"
			? labels.win
			: normalizedResult === "loss"
				? labels.loss
				: normalizedResult === "draw"
					? labels.draw
					: result || "-";
	const resultClass =
		normalizedResult === "win"
			? "MatchHistoryResult MatchHistoryWin"
			: normalizedResult === "loss"
				? "MatchHistoryResult MatchHistoryLoss"
				: "MatchHistoryResult MatchHistoryDraw";

	return (
		<tr key={getMatchValue(match, "MatchId", "id", index)}>
			<td>{getMatchValue(match, "Timestamp", "date")}</td>
			<td>{getMatchValue(match, "Mode", "mode")}</td>
			<td>{getMatchValue(match, "Map", "map")}</td>
			<td>{getMatchValue(match, "Duration", "duration")}</td>
			<td className={resultClass}>{resultLabel}</td>
		</tr>
	);
}

export default function MatchHistory({
	matches = [],
	currentTranslations,
	initialOpen = false,
	showToggle = true,
}) {
	const [isOpen, setIsOpen] = useState(initialOpen);

	return (
		<section className="MatchHistoryBoard">
			<div className="MatchHistoryHeader">
				<h2 className="SectionTitle">
					{currentTranslations.matchHistoryTitle}
				</h2>
				{showToggle && (
					<button
						type="button"
						className="MatchHistoryToggle"
						onClick={() => setIsOpen((previous) => !previous)}
						aria-expanded={isOpen}
					>
						{isOpen
							? currentTranslations.hideMatchHistory
							: currentTranslations.checkMatchHistory}
					</button>
				)}
			</div>

			{isOpen &&
				(matches.length === 0 ? (
					<p className="MatchHistoryEmpty">
						{currentTranslations.noMatches}
					</p>
				) : (
					<div className="MatchHistoryTableWrapper">
						<table className="MatchHistoryTable">
							<thead>
								<tr>
									<th>
										{currentTranslations.matchHistoryDate}
									</th>
									<th>
										{currentTranslations.matchHistoryMode}
									</th>
									<th>
										{currentTranslations.matchHistoryMap}
									</th>
									<th>
										{
											currentTranslations.matchHistoryDuration
										}
									</th>
									<th>
										{currentTranslations.matchHistoryResult}
									</th>
								</tr>
							</thead>
							<tbody>
								{matches.map((match, index) =>
									renderMatchRow(
										match,
										index,
										currentTranslations,
									),
								)}
							</tbody>
						</table>
					</div>
				))}
		</section>
	);
}
