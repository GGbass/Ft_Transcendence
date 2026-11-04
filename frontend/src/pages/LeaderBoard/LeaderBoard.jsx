import React, {useEffect, useMemo, useState,} from "react";

import { translations } from "../../lib/translations";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";
import { getLeaderboard } from "../../api/Leaderboard/leaderboard.js";
import "./LeaderBoard.css";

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

	const [players, setPlayers] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState("");

	const [sortKey, setSortKey] = useState("matches");
	const [isDescending, setIsDescending] = useState(true);

	useEffect(() => {
		async function loadLeaderboard()
		{
			try
			{
				const data = await getLeaderboard();

				// console.log("LEADERBOARD FROM LARAVEL:", data);

				setPlayers(data);
				setError("");
			}
			catch (error)
			{
				console.error(
					"LEADERBOARD ERROR:",
					error
				);

				setError(
					error.message ||
					"Unable to load leaderboard"
				);
			}
			finally
			{
				setIsLoading(false);
			}
		}

		loadLeaderboard();
	}, []);

	const sortedPlayers = useMemo(
		() => sortPlayers(
			players,
			sortKey,
			isDescending
		),
		[
			players,
			sortKey,
			isDescending
		],
	);

	function handleSort(key)
	{
		if (key === sortKey)
		{
			setIsDescending(
				(prev) => !prev
			);
		}
		else
		{
			setSortKey(key);
			setIsDescending(true);
		}
	}

	if (isLoading)
	{
		return (
			<PageBackground>
				<section className="LeaderBoardSection">
					<p>Loading leaderboard...</p>
				</section>
			</PageBackground>
		);
	}

	if (error)
	{
		return (
			<PageBackground>
				<section className="LeaderBoardSection">
					<p className="ErrorMessage">
						{error}
					</p>
				</section>
			</PageBackground>
		);
	}

	return (
		<PageBackground>
			<section className="LeaderBoardSection">
				<h1 className="LeaderBoardTitle">
					{t.title}
				</h1>

				{renderSortButtons(
					t,
					sortKey,
					handleSort
				)}

				{renderTable(
					t,
					sortedPlayers,
					sortKey,
					isDescending,
					handleSort
				)}
			</section>
		</PageBackground>
	);
}