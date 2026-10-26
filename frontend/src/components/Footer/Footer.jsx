
import React from 'react';
import './Footer.css';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const navLinks = [
	{ href: '/', key: 'navHome' },
	{ href: '/login', key: 'navLogin' },
	{ href: '/register', key: 'navRegister' },
	{ href: '/leaderboard', key: 'navLeaderboard' },
];

function renderFooterContent(currentTranslations)
{
    return (
        <div className="footer-content">
            <h3 className="footer-title">
                Ft Transcendence
            </h3>
            <p className="footer-description">
                Elementals
            </p>
        </div>
    );
}

function renderFooterLinks(currentTranslations)
{
	return (
		<nav className="footer-links" aria-label="Footer navigation">
		{/* {	{navLinks.map(link => (
				<a key={link.key} href={link.href}>
					{currentTranslations[link.key]}
				</a>
			))}} */}
		</nav>
	);
}

function renderFooterBottom(currentTranslations)
{
	return (
		<div className="footer-bottom">
			<p>
				© {new Date().getFullYear()} Ft Transcendence Elementals.
			</p>
		</div>
	);
}

function renderFooter(currentTranslations)
{
	return (
		<footer className="footer">
			<div className="container">
				{renderFooterContent(currentTranslations)}
				{renderFooterLinks(currentTranslations)}
				{renderFooterBottom(currentTranslations)}
			</div>
		</footer>
	);
}

export default function Footer({ currentTranslations })
{
	return (
		renderFooter(currentTranslations)
	);
}
