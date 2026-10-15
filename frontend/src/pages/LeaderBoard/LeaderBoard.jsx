import React, { useMemo, useState } from "react";
import { translations } from "../../lib/translations";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";
import "./LeaderBoard.css";

// TODO: replace with data from /api/leaderboard
const players = [
	{ id: 1, name: "Gonzo", wins: 42, losses: 8, matches: 9800, kills: 500 },
	{ id: 2, name: "Player2", wins: 35, losses: 12, matches: 8450, kills: 450 },
	{ id: 3, name: "Player3", wins: 28, losses: 15, matches: 7100, kills: 400 },
	{ id: 4, name: "Player4", wins: 20, losses: 20, matches: 5300, kills: 350 },
];

const podiumStyles = ["RankGold", "RankSilver", "RankBronze"];
const sortableKeys = ["wins", "losses", "matches", "kills"];

function getRankStyle(index)
{
	return podiumStyles[index] ?? "RankDefault";
}

function sortPlayers(list, sortKey, isDescending)
{
	const direction = isDescending ? -1 : 1;

	return [...list].sort((a, b) => (a[sortKey] - b[sortKey]) * direction);
}

function renderSortButtons(t, sortKey, onSort)
{
	return (
		<div className="SortBar">
			<span className="SortLabel">{t.sortBy}</span>
			{sortableKeys.map((key) => (
				<button
					key={key}
					type="button"
					onClick={() => onSort(key)}
					className={`SortButton ${sortKey === key ? "SortButtonActive" : ""}`}
				>
					{t[key]}
				</button>
			))}
		</div>
	);
}

function renderHeader(t, sortKey, isDescending, onSort)
{
	const arrow = isDescending ? "▼" : "▲";

	return (
		<thead className="TableHead">
			<tr>
				<th className="TableHeadCell">{t.rank}</th>
				<th className="TableHeadCell">{t.player}</th>
				{sortableKeys.map((key) => (
					<th
						key={key}
						onClick={() => onSort(key)}
						className="TableHeadCell SortableHeadCell"
					>
						{t[key]} {sortKey === key && arrow}
					</th>
				))}
			</tr>
		</thead>
	);
}

function renderRow(player, index, sortKey)
{
	return (
		<tr key={player.id} className="TableRow">
			<td className={`TableCell ${getRankStyle(index)}`}>#{index + 1}</td>
			<td className="TableCell PlayerName">{player.name}</td>
			{sortableKeys.map((key) => (
				<td
					key={key}
					className={`TableCell ${sortKey === key ? "ActiveCell" : ""}`}
				>
					{player[key]}
				</td>
			))}
		</tr>
	);
}

function renderTable(t, list, sortKey, isDescending, onSort)
{
	return (
		<div className="TableWrapper">
			<table className="Table">
				{renderHeader(t, sortKey, isDescending, onSort)}
				<tbody>
					{list.map((player, index) => renderRow(player, index, sortKey))}
				</tbody>
			</table>
		</div>
	);
}

export default function LeaderBoard({ selectedLanguage })
{
	const currentTranslations = translations[selectedLanguage.code];
	const t = currentTranslations.leaderboard;

	const [sortKey, setSortKey] = useState("matches");
	const [isDescending, setIsDescending] = useState(true);

	const sortedPlayers = useMemo(
		() => sortPlayers(players, sortKey, isDescending),
		[sortKey, isDescending],
	);

	function handleSort(key)
	{
		if (key === sortKey)
			setIsDescending((prev) => !prev);
		else
		{
			setSortKey(key);
			setIsDescending(true);
		}
	}

	return (
		<PageBackground>
			<section className="LeaderBoardSection">
				<h1 className="LeaderBoardTitle">{t.title}</h1>
				{renderSortButtons(t, sortKey, handleSort)}
				{renderTable(t, sortedPlayers, sortKey, isDescending, handleSort)}
			</section>
		</PageBackground>
	);
}