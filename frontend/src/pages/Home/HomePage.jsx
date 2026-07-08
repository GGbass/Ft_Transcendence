import "./HomePage.css";
import { useEffect, useState } from "react";
import Header from "../../components/Header/Header.jsx";
import backgroundImage from "../../../images/background.jpg";

const features = [
	{
		title: "Laravel route",
		text: "The controller sends data into the view and keeps the page logic organized.",
	},
	{
		title: "React component",
		text: "This part of the page is now rendered by React instead of Blade.",
	},
	{
		title: "Tailwind styling",
		text: "The layout stays clean and fast using utility classes directly in the markup.",
	},
	{
		title: "MySQL database",
		text: "Data is stored and managed efficiently using a MySQL database.",
	},
];

export default function HomePage() {
	const [backendStatus, setBackendStatus] = useState(
		"checking backend connection...",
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
			}
			catch (error)
			{
				if (!ignore) {
					setBackendStatus("backend connection failed");
					setIsBackendConnected(false);
				}
			}
		}

		loadBackendStatus();

		return () => {
			ignore = true;
		};
	}, []);

	return (
		<div
			className="background-image"
			style={{
				backgroundImage: `url(${backgroundImage})`,
			}}
		>
			<Header />

			<button
				className="ToolsUsed"
				type="button"
				onClick={() => setShowFeatures((prev) => !prev)}
				aria-expanded={showFeatures}
				aria-controls="features-list"
			>
				{showFeatures ? "Hide tools we used" : "Tools we used"}
			</button>
			{/* <section className="mx-auto max-w-5xl px-3 py-6"> */}
			<section className="FeaturesSection">
				{showFeatures && (
					<div id="features-list" className="FeaturesGrid">
						{features.map((feature) => (
							<article
								key={feature.title}
								className="FeatureCard"
							>
								<h2 className="FeatureTitle">
									{feature.title}
								</h2>
								<p className="FeatureText">
									{feature.text}
								</p>
							</article>
						))}
					</div>
				)}
				{/* Connection with Backend */}

				{
					<div className="ConnectionTest">
						<p className="TextInsideConnectionTest">
							Backend connection test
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
				}
			</section>
		</div>
	);
}
