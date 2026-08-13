import "./PlayPage.css";
import { useState } from "react";
import { translations } from "../../lib/translations";
import PageBackground from "../../components/PageBackground/PageBackground.jsx";

import config from "../../../../game_module/public/config/config.json";

const GAME_WIDTH = config.server.windowWidth;
const GAME_HEIGHT = config.server.windowHeight;

export default function PlayPage({ selectedLanguage })
{
	const currentTranslations = translations[selectedLanguage.code];
	const [gameSrc, setGameSrc] = useState("");

	function launchOfflineGame()
	{
		setGameSrc("/game/?mode=offline");
	}

	return (
		<PageBackground>
			<div className="PlayPage">
				<h1>{currentTranslations.navPlay}</h1>
				<p>Welcome to the Play Page!</p>
				<button type="button" className="PlayLaunchButton" onClick={launchOfflineGame}>
					Launch Offline Game
				</button>
				<div className="GameFrame" style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}>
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