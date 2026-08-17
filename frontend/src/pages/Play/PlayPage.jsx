import "./PlayPage.css";
import { useState } from "react";
import { translations } from "../../lib/translations";
import PageBackground from "../../components/PageBackground/PageBackground.jsx";

import config from "../../../../game_module/public/config/config.json";

const GAME_WIDTH = config.server.windowWidth + 200;
const GAME_HEIGHT = config.server.windowHeight;

// The game module is a separate Vite app; its dev server owns absolute-path
// asset requests, so the iframe must load it from its own origin directly
// instead of through the frontend's /game proxy (which only rewrites the
// first HTML request and leaves every asset request unproxied).
const GAME_DEV_PORT = 8080;
const GAME_ORIGIN = `${window.location.protocol}//${window.location.hostname}:${GAME_DEV_PORT}`;

export default function PlayPage({ selectedLanguage }) {
  const currentTranslations = translations[selectedLanguage.code];
  const [gameSrc, setGameSrc] = useState("");

  function launchOfflineGame() {
    setGameSrc(`${GAME_ORIGIN}/?mode=offline`);
  }

  return (
    <PageBackground>
      <div className="PlayPage">
        <h1>{currentTranslations.navPlay}</h1>
        <p>Welcome to the Play Page!</p>
        <button
          type="button"
          className="PlayLaunchButton"
          onClick={launchOfflineGame}
        >
          Launch Offline Game
        </button>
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
