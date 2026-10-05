import "./Testing.css";
import { useEffect, useState } from "react";
import { translations } from "../../lib/translations";
import { apiUrl } from "../../lib/serviceOrigins";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";

function ToolsToggleButton({ showFeatures, onToggle, label, openLabel }) {
	return (
		<div className="ToolsToggleButton">
			<button
				className="ToolsUsed"
				type="button"
				onClick={onToggle}
				aria-expanded={showFeatures}
				aria-controls="features-list"
			>
				{showFeatures ? openLabel : label}
			</button>
		</div>
	);
}

/* function checkBackendConnection( currentTranslations, isBackendConnected, backendStatus,)
{
	return (
	<div className="ConnectionTest">
		<p className="TextInsideConnectionTest">
			{currentTranslations.backendTitle}
		</p>
	</div>
		<p
		className={`BackendStatusText ${
			isBackendConnected === true
			? "BackendStatusConnected"
			: isBackendConnected === false
			? "BackendStatusFailed"
			: ""
		}`} >
		{backendStatus}
		</p>
	);
} */

function checkBackendConnection(
	currentTranslations,
	isBackendConnected,
	backendStatus,
) {
	return (
		<>
			<div className="flex justify-center mt-102 border border-transparent bg-transparent p-1">
				<p className="text-4xl font-semibold tracking-tight text-white transition-colors duration-150">
					{currentTranslations.backendTitle}
				</p>
			</div>
			<p
				className={`mt-2 text-medium ${
					isBackendConnected === true
						? "text-[#1ece2f] flex justify-center"
						: isBackendConnected === false
							? "text-[#c9dd32] flex justify-center"
							: "text-slate-600 box-decoration-slice border-x-black"
				}`}
			>
				{backendStatus}
			</p>
		</>
	);
}

export default function TestingPage({ selectedLanguage }) {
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
				const response = await fetch(apiUrl("/api/status"));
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
