import "./HomePage.css";
import { useEffect, useState } from "react";
import { translations } from "../../lib/translations";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";

function ToolsToggleButton({ showFeatures, onToggle, label, openLabel }) {
  return (
    <button
      className="ToolsUsed"
      type="button"
      onClick={onToggle}
      aria-expanded={showFeatures}
      aria-controls="features-list"
    >
      {showFeatures ? openLabel : label}
    </button>
  );
}

function checkBackendConnection(
  currentTranslations,
  isBackendConnected,
  backendStatus,
) {
  return (
    <div className="ConnectionTest">
      <p className="TextInsideConnectionTest">
        {currentTranslations.backendTitle}
      </p>
      <p
        className={`BackendStatusText ${
          isBackendConnected === true
            ? "BackendStatusConnected"
            : isBackendConnected === false
              ? "BackendStatusFailed"
              : ""
        }`}
      >
        {backendStatus}
      </p>
    </div>
  );
}

export default function HomePage({ selectedLanguage }) {
  const currentTranslations = translations[selectedLanguage.code];
  const [backendStatus, setBackendStatus] = useState(
    currentTranslations.backendChecking,
  );
  const [isBackendConnected, setIsBackendConnected] = useState(null);
  const [showFeatures, setShowFeatures] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadBackendStatus() {
      try {
        const response = await fetch("/api/status");

        if (!response.ok) {
          throw new Error("Backend status request failed");
        }

        const data = await response.json();

        if (!ignore) {
          setBackendStatus(
            `${data.message} on port ${data.port} at ${data.time}`,
          );
          setIsBackendConnected(true);
        }
      } catch (error) {
        if (!ignore) {
          setBackendStatus(currentTranslations.backendFailed);
          setIsBackendConnected(false);
        }
      }
    }

    loadBackendStatus();

    return () => {
      ignore = true;
    };
  }, [currentTranslations.backendChecking, currentTranslations.backendFailed]);

  return (
    <PageBackground>
      <ToolsToggleButton
        showFeatures={showFeatures}
        onToggle={() => setShowFeatures((prev) => !prev)}
        label={currentTranslations.toolsButton}
        openLabel={currentTranslations.toolsButtonOpen}
      />

      {/* <section className="mx-auto max-w-5xl px-3 py-6"> */}
      <section className="FeaturesSection">
        {showFeatures && (
          <div id="features-list" className="FeaturesGrid">
            {currentTranslations.features.map((feature) => (
              <article key={feature.title} className="FeatureCard">
                <h2 className="FeatureTitle">{feature.title}</h2>
                <p className="FeatureText">{feature.text}</p>
              </article>
            ))}
          </div>
        )}

        {checkBackendConnection(
          currentTranslations,
          isBackendConnected,
          backendStatus,
        )}
      </section>
    </PageBackground>
  );
}
