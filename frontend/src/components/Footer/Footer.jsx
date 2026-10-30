import { Link } from "react-router-dom";
import "./Footer.css";
import React from "react";

const FOOTER_LINKS = [
	{ href: "/", key: "navHome" },
	{ href: "/leaderboard", key: "navLeaderboard" },
	{ href: "/PrivacyPolicy", key: "navPrivacy" },
	/* { href: "/terms", key: "navTerms" }, */
];

function renderFooterTools(currentTranslations)
{
	return (
		<div className="FooterTools">
			<p className="ToolTitle">{currentTranslations.featuresTitle}</p>
			<p className="ToolElement">{currentTranslations.features[0].title}</p>
			<p className="ToolElement">{currentTranslations.features[1].title}</p>
			<p className="ToolElement">{currentTranslations.features[2].title}</p>
			<p className="ToolElement">{currentTranslations.features[3].title}</p>
		</div>
	);
}

function renderFooterBrand(currentTranslations)
{
	return (
		<div className="FooterBrand">
			<h3 className="FooterTitle">Ft Transcendence</h3>
			<p className="FooterSubtitle">{currentTranslations.footerTagline}</p>
		</div>
	);
}

function renderFooterLinks(currentTranslations)
{
	return (
		<nav className="FooterLinks" aria-label={currentTranslations.footerNavLabel}>
			{FOOTER_LINKS.map((link) => (
				<Link key={link.href} to={link.href} className="FooterLink">
					{currentTranslations[link.key]}
				</Link>
			))}
		</nav>
	);
}

function renderFooterBottom(currentTranslations)
{
	return (
		<div className="FooterBottom">
			<p className="FooterCopyright">
				© {new Date().getFullYear()} Ft Transcendence Elementals. {currentTranslations.footerRights}
			</p>
		</div>
	);
}

export default function Footer({ currentTranslations })
{
	return (
		<footer className="FooterSection">
			<div className="FooterContainer">
				{renderFooterBrand(currentTranslations)}
				{renderFooterLinks(currentTranslations)}
				{renderFooterBottom(currentTranslations)}
				{/* {renderFooterTools(currentTranslations)} */}
			</div>
		</footer>
	);
}