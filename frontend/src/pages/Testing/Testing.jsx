import React from "react";
import { Link } from "react-router-dom";
import { translations } from "../../lib/translations";
import PageBackground from "../../components/imgs/PageBackground/HomeBackground.jsx";
import "./Testing.css";


function renderHeroSection(currentTranslations) {
	return (
		<section className="HeroSection">
			<h1 className="HeroTitle">{currentTranslations.heroTitle}</h1>
			<p className="HeroSubtitle">{currentTranslations.heroSubtitle}</p>
			<Link to="/login" className="HeroButton">
				{currentTranslations.heroButton}
			</Link>
		</section>
	);
}

function renderRosterSection(currentTranslations) {
	return (
		<section className="RosterSection">
			<h2 className="SectionTitle">{currentTranslations.rosterTitle}</h2>
			<div className="RosterGrid">
				{currentTranslations.fighters.map((fighter) => renderFighterCard(fighter))}
			</div>
		</section>
	);
}

function renderFighterCard(fighter) {
	return (
		<article key={fighter.name} className="FighterCard">
			<img src={fighter.imageUrl} alt={fighter.name} className="FighterImage" />
			<h3 className="FighterName">{fighter.name}</h3>
			<p className="FighterDescription">{fighter.description}</p>
		</article>
	);
}

function renderFeaturesSection(currentTranslations) {
	return (
		<section className="FeaturesSection">
			<h2 className="SectionTitle">{currentTranslations.featuresTitle}</h2>
			<div className="FeaturesGrid">
				{currentTranslations.features.map((feature) => renderFeatureCard(feature))}
			</div>
		</section>
	);
}

function renderFeatureCard(feature) {
	return (
		<article key={feature.title} className="FeatureCard">
			<h3 className="FeatureTitle">{feature.title}</h3>
			<p className="FeatureText">{feature.text}</p>
		</article>
	);
}

function renderCtaSection(currentTranslations) {
	return (
		<section className="CtaSection">
			<h2 className="CtaTitle">{currentTranslations.ctaTitle}</h2>
			<Link to="/register" className="CtaButton">
				{currentTranslations.ctaButton}
			</Link>
		</section>
	);
}

export default function Testing({ selectedLanguage })
{
	const currentTranslations = translations[selectedLanguage.code];

	return (
		<PageBackground>
			{renderHeroSection(currentTranslations)}
			{renderRosterSection(currentTranslations)}
			{renderFeaturesSection(currentTranslations)}
			{renderCtaSection(currentTranslations)}
		</PageBackground>
	);
}
