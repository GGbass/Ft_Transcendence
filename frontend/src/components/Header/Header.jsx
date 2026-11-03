import "./Header.css";
import { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthProvider.jsx";
import { languages, translations } from "../../lib/translations";
import FriendPanel from "../Friends/FriendPanel.jsx";

const navLinksOn = [
	{ href: "/", key: "navHome" },
	{ href: "/profile", key: "navProfile" },
	{ href: "/play", key: "navPlay" },
	{ href: "/leaderboard", key: "navLeaderboard" },
];

const navLinksOff = [
	{ href: "/", key: "navHome" },
	{ href: "/login", key: "navLogin" },
	{ href: "/register", key: "navRegister" },
];

const dropDownLinksOn = [
	{ id: "1", key: "navProfile", href: "/profile", icon: "profile-icon" },
	{ id: "2", key: "navPlay", href: "/play", icon: "play-icon" },
	{ id: "3", key: "navLogout", href: "/logout", icon: "logout-icon" },
];

const dropDownLinksOff = [
	{ id: "1", key: "navRegister", href: "/register", icon: "register-icon" },
	{ id: "2", key: "navLogin", href: "/login", icon: "sign-in-icon" },
];

function renderDropDownItem(link, currentTranslations, onSelect)
{
	return (
		<li
			key={link.id}
			className="DropDownItem"
			onClick={() => onSelect(link.href)}
		>
			<span className={`DropDownIcon ${link.icon}`} />
			<span className="DropDownLabel">
				{currentTranslations[link.key] ?? link.key}
			</span>
		</li>
	);
}

function renderDropDownList( dropDownLinks, currentTranslations, onSelect, isOpen)
{
	return (
		<div className={`DropDown ${isOpen ? "DropDown--open" : ""}`}>
			<ul className="DropDownList">
				{dropDownLinks.map((link) =>
					renderDropDownItem(link, currentTranslations, onSelect),
				)}
			</ul>
		</div>
	);
}

function renderTriggerButton(isOpen, onToggle)
{
	return (
		<button
			type="button"
			className="ProfileTrigger"
			onClick={onToggle}
			aria-expanded={isOpen}
			aria-haspopup="menu"
		>
			<svg
				className="ProfileIcon"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.5}
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.964 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
				/>
			</svg>
		</button>
	);
}

function DropDown({ selectedLanguage, isLogIn, onLogout })
{
	const [showDropDown, setShowDropDown] = useState(false);
	const wrapperRef = useRef(null);
	const currentTranslations = translations[selectedLanguage.code];
	const dropDownLinks = isLogIn ? dropDownLinksOn : dropDownLinksOff;
	const navigate = useNavigate();

	useEffect(() => {
		function handleOutsideClick(event) {
			if (
				wrapperRef.current &&
				!wrapperRef.current.contains(event.target)
			) {
				setShowDropDown(false);
			}
		}

		document.addEventListener("mousedown", handleOutsideClick);
		return () =>
			document.removeEventListener("mousedown", handleOutsideClick);
	}, []);

	async function handleSelect(href) {
		setShowDropDown(false);

		if (href === "/logout") {
			await onLogout();
			navigate("/login");
			return;
		}

		navigate(href);
	}

	return (
		<div className="DropDownWrapper group" ref={wrapperRef}>
			{renderTriggerButton(showDropDown, () =>
				setShowDropDown((prev) => !prev),
			)}
			{renderDropDownList(
				dropDownLinks,
				currentTranslations,
				handleSelect,
				showDropDown,
			)}
		</div>
	);
}

function LanguageSwitcher({ selectedLanguage, onSelect }) {
	const [showLanguages, setShowLanguages] = useState(false);
	const menuRef = useRef(null);

	useEffect(() => {
		function handleOutsideClick(event) {
			if (menuRef.current && !menuRef.current.contains(event.target)) {
				setShowLanguages(false);
			}
		}

		document.addEventListener("mousedown", handleOutsideClick);
		return () =>
			document.removeEventListener("mousedown", handleOutsideClick);
	}, []);

	function handleSelect(language) {
		onSelect(language);
		setShowLanguages(false);
	}

	return (
		<div className="LanguageSwitcher" ref={menuRef}>
			<button
				className="LanguageButton"
				type="button"
				onClick={() => setShowLanguages((prev) => !prev)}
				aria-expanded={showLanguages}
				aria-haspopup="menu"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					viewBox="0 0 24 24"
					fill="none"
					aria-hidden="true"
					focusable="false"
					className="LanguageButton__icon"
				>
					<path
						strokeLinejoin="round"
						d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418"
					/>
				</svg>
				<span>{selectedLanguage.title}</span>
				<span className="LanguageButton__chevron" aria-hidden="true">
					▾
				</span>
			</button>

			{showLanguages && (
				<div
					className="LanguageMenu"
					role="menu"
					aria-label="Choose language"
				>
					{languages.map((language) => (
						<button
							key={language.code}
							type="button"
							className={`LanguageMenuItem ${
								selectedLanguage.code === language.code
									? "LanguageMenuItem--active"
									: ""
							}`}
							onClick={() => handleSelect(language)}
							role="menuitemradio"
							aria-checked={
								selectedLanguage.code === language.code
							}
						>
							{language.title}
						</button>
					))}
				</div>
			)}
		</div>
	);
}

function LogoutButton({ selectedLanguage, onLogout })
{
	const navigate = useNavigate();
	const currentTranslations = translations[selectedLanguage.code];

	async function handleLogout() {
		await onLogout();
		navigate("/login");
	}

	return (
		<button type="button" className="LogoutButton" onClick={handleLogout}>
			{currentTranslations.navLogout}
		</button>
	);
}

export default function Header({ selectedLanguage, onSelectLanguage }) {
	const location = useLocation();
	const currentPath = `${location.pathname}${location.search}${location.hash}`;
	const currentTranslations = translations[selectedLanguage.code];
	const { status, logout } = useContext(AuthContext);

	const isLogIn = status === "authenticated";
 
	const navLinks = isLogIn ? navLinksOn : navLinksOff;
	return (
		<header className="header">
			<div className="header__inner">
				<div>
					<Link to="/" className="ft_transcendence">
						ft_transcendence
					</Link>
					<p className="mt-1 text-xs text-slate-500">
						{""}
						{currentTranslations.currentRoute}{" "}
						<span className="font-mono text-slate-700">
							{currentPath}
						</span>
					</p>
				</div>
				<DropDown
					selectedLanguage={selectedLanguage}
					isLogIn={isLogIn}
					onLogout={logout}
				/>
				<nav className="header__nav">
					{navLinks.map((link) => (
						<Link
							key={link.href}
							to={link.href}
							className={`navLink ${
								currentPath === link.href
									? "navLink--active"
									: ""
							}`}
						>
							{currentTranslations[link.key]}
						</Link>
					))}
				</nav>
				<LanguageSwitcher
					selectedLanguage={selectedLanguage}
					onSelect={onSelectLanguage}
				/>
				{
					<div>
					{isLogIn && (
						<FriendPanel selectedLanguage={selectedLanguage}/>
					)}
					</div>
				}
				{isLogIn && (
					<LogoutButton
						selectedLanguage={selectedLanguage}
						onLogout={logout}
					/>
				)}
			</div>
		</header>
	);
}
