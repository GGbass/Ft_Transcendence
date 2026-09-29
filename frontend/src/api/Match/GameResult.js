[
	{GameResult:
	{
		MatchId: "m-10293",
		Mode: "Competitivo 5v5",
		Map: "Valle Oscuro",
		Duration: "24:15",
		Timestamp: "Hace 2 horas",
		Result: "WIN", // "WIN" | "LOSS" | "DRAW"
		PlayerStats:
		{
			Character: string,
			CharacterIcon: string,
			Kills: int,
			Deaths: int,
			Assists: int,
			DamageDealt: int,
			Mvp: boolean
		},
		Teams:
		{
			Blue: [/* Lista de jugadores del equipo A */],
			Red: [/* Lista de jugadores del equipo B */]
		}
	}
	}
]

export async function getGameResults()
{
	return (GameResult[0].GameResult);
}
