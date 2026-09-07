import "./PlayPage.css";
import { useState } from "react";
import { translations } from "../../lib/translations";
import {
	GAME_FRONTEND_ORIGIN,
	gameFrontendUrl,
} from "../../lib/serviceOrigins";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";

import config from "../../../../game_module/public/config/config.json";

const GAME_WIDTH = config.server.windowWidth + 300;
const GAME_HEIGHT = config.server.windowHeight;

export default function PlayPage({ selectedLanguage }) {
	const currentTranslations = translations[selectedLanguage.code];
	const [gameSrc, setGameSrc] = useState("");
	const [gameError, setGameError] = useState("");

	async function ensureGameReachable() {
		// no-cors avoids failing on missing CORS headers; a thrown error still
		// means nothing is listening on the published game frontend origin.
		await fetch(GAME_FRONTEND_ORIGIN, {
			mode: "no-cors",
			signal: AbortSignal.timeout(800),
		});
	}

	async function launchRegularGame() {
		setGameError("");
		try {
			await ensureGameReachable();
			setGameSrc(gameFrontendUrl("/"));
		} catch {
			setGameError(
				`Could not reach the game frontend at ${GAME_FRONTEND_ORIGIN}. Set VITE_GAME_FRONTEND_ORIGIN in frontend/.env to the published host and port.`,
			);
		}
	}

	async function launchOfflineGame() {
		setGameError("");
		try {
			await ensureGameReachable();
			setGameSrc(gameFrontendUrl("/?mode=offline"));
		} catch {
			setGameError(
				`Could not reach the game frontend at ${GAME_FRONTEND_ORIGIN}. Set VITE_GAME_FRONTEND_ORIGIN in frontend/.env to the published host and port.`,
			);
		}
	}

	return (
		<PageBackground>
			<div className="PlayPage">
				<h1>{currentTranslations.navPlay}</h1>
				<p> </p>
				<div className="PlayLaunchButtons">
					<button
						type="button"
						className="PlayLaunchButton"
						onClick={launchRegularGame}
					>
						Launch Regular Game
					</button>
					<button
						type="button"
						className="PlayLaunchButton"
						onClick={launchOfflineGame}
					>
						Launch Offline Game
					</button>
				</div>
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
							Press a launch button to start the game inside this frame.
						</div>
					)}
				</div>
			</div>
		</PageBackground>
	);
}
