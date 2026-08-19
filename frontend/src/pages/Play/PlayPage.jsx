import "./PlayPage.css";
import { useState } from "react";
import { translations } from "../../lib/translations";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";

import config from "../../../../game_module/public/config/config.json";

const GAME_WIDTH = config.server.windowWidth + 100;
const GAME_HEIGHT = config.server.windowHeight;

// game_module's Vite dev server has no strictPort, so it silently shifts to
// the next free port whenever 8080 is taken. There is no browser API to ask
// the OS which port a process bound to, so the port must be declared once
// (VITE_GAME_PORT) instead of guessed by probing a list of numbers.
const GAME_DEV_PORT = Number(import.meta.env.VITE_GAME_PORT ?? 8080);
const GAME_ORIGIN = `${window.location.protocol}//${window.location.hostname}:${GAME_DEV_PORT}`;

export default function PlayPage({ selectedLanguage })
{
	const currentTranslations = translations[selectedLanguage.code];
	const [gameSrc, setGameSrc] = useState("");
	const [gameError, setGameError] = useState("");

	async function launchOfflineGame()
	{
		setGameError("");
		try
		{
		// no-cors avoids failing on missing CORS headers; a thrown error still
		// means nothing is listening on GAME_DEV_PORT.
		await fetch(GAME_ORIGIN, {
		  mode: "no-cors",
		  signal: AbortSignal.timeout(800),
		});
		setGameSrc(`${GAME_ORIGIN}/?mode=offline`);
		}
		catch
		{
			setGameError(
			`Could not reach the game server at ${GAME_ORIGIN}. If Vite printed a different port, set VITE_GAME_PORT in frontend/.env to match.`,
			);
		}
	}

	return (
	<PageBackground>
		<div className="PlayPage">
			<h1>{currentTranslations.navPlay}</h1>
			<p> </p>
			<button
				type="button"
				className="PlayLaunchButton"
				onClick={launchOfflineGame}
			>
				Launch Offline Game
			</button>
			{gameError && <p className="GameErrorText">{gameError}</p>}
			<div
				className="GameFrame"
				style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
			>
				{gameSrc ? (
				<iframe
					title="Transcendence Game"
					src={gameSrc}
					className="GameFrameIFrame"
					allow="fullscreen"
				/>
				) : (
				<div className="GameFramePlaceholder">
					Press Launch Offline Game to start inside this frame.
				</div>
				)}
			</div>
		</div>
	</PageBackground>
	);
}
