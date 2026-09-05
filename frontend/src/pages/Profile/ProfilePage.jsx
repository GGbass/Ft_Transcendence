import { useState, useEffect } from "react";
/* import PageBackground from "./PageBackground"; */
import { translations } from "../../lib/translations";
import "./ProfilePage.css";

export default function ProfilePage({ selectedLanguage }) {
  const currentTranslations = translations[selectedLanguage.code];

  const [profile, setProfile] = useState(null);
  const [matchHistory, setMatchHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let ignore = true;
    fetchProfileData(
      currentTranslations,
      ignore,
      setProfile,
      setMatchHistory,
      setLoadError,
      setIsLoading,
    );
    return () => {
      ignore = true;
    };
  }, [currentTranslations.profileLoadFailed]);

  return renderProfileContent(
    isLoading,
    loadError,
    profile,
    matchHistory,
    currentTranslations,
  );
}

async function fetchProfileData(
  currentTranslations,
  ignore,
  setProfile,
  setMatchHistory,
  setLoadError,
  setIsLoading,
) {
  try {
    const [profileRes, historyRes] = await Promise.all([
      fetch("/api/profile"),
      fetch("/api/match-history"),
    ]);

    if (!profileRes.ok || !historyRes.ok) {
      throw new Error("Profile request failed");
    }

    const profileData = await profileRes.json();
    const historyData = await historyRes.json();

    if (!ignore) {
      setProfile(profileData);
      setMatchHistory(historyData.matches);
      setIsLoading(false);
    }
  } catch (error) {
    if (!ignore) {
      setLoadError(currentTranslations.profileLoadFailed);
      setIsLoading(false);
    }
  }
}

function renderProfileContent(
  isLoading,
  loadError,
  profile,
  matchHistory,
  currentTranslations,
) {
  if (isLoading) {
    return (
      <p className="StatusMessage">{currentTranslations.profileLoading}</p>
    );
  }

  if (loadError) {
    return <p className="StatusMessage ErrorMessage">{loadError}</p>;
  }

  return (
    <section className="ProfileContainer">
      {renderProfileHeader(profile, currentTranslations)}
      {renderMatchHistory(matchHistory, currentTranslations)}
    </section>
  );
}

function renderProfileHeader(profile, currentTranslations) {
  return (
    <div className="ProfileHeader">
      <div className="AvatarBox">
        <img
          src={profile.avatarUrl}
          alt={profile.username}
          className="AvatarImage"
        />
      </div>

      <div className="ProfileInfo">
        <h1 className="ProfileUsername">{profile.username}</h1>
        <p className="ProfileStats">
          {currentTranslations.wins}: {profile.wins} •{" "}
          {currentTranslations.losses}: {profile.losses}
        </p>
      </div>
    </div>
  );
}

function renderMatchHistory(matchHistory, currentTranslations) {
  return (
    <div className="MatchHistorySection">
      <h2 className="SectionTitle">{currentTranslations.matchHistoryTitle}</h2>

      {matchHistory.length === 0 ? (
        <p className="StatusMessage">{currentTranslations.noMatches}</p>
      ) : (
        <ul className="MatchList">
          {matchHistory.map((match) =>
            renderMatchCard(match, currentTranslations),
          )}
        </ul>
      )}
    </div>
  );
}

function renderMatchCard(match, currentTranslations) {
  const isWin = match.result === "win";

  return (
    <li key={match.id} className="MatchCard">
      <span
        className={isWin ? "MatchResult MatchWin" : "MatchResult MatchLoss"}
      >
        {isWin ? currentTranslations.win : currentTranslations.loss}
      </span>
      <span className="MatchOpponent">
        {currentTranslations.vs} {match.opponent}
      </span>
      <span className="MatchDate">{match.date}</span>
    </li>
  );
}
