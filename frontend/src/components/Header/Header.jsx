import "./Header.css";

const navLinks = [
    { href: "/", label: "Home" },
    { href: "/register", label: "Register" },
    { href: "/about", label: "About" },
    { href: "/testing", label: "Testing" },
];

export default function Header() {
    const currentPath =
        typeof window !== "undefined"
            ? `${window.location.pathname}${window.location.search}${window.location.hash}`
            : "/";

    return (
        <header
            className="header"
            style={{
                "--header-text-color": "#ffff",
                "--nav-hover-color": "#870000",
            }}
        >
            <div className="header__inner">
                <div>
                    <a href="/" className="ft_transcendence">
                        ft_transcendence
                    </a>
                    <p className="mt-1 text-xs text-slate-500">
                        {" "}
                        {/* it'll be remove later */}
                        Current route:{" "}
                        <span className="font-mono text-slate-700">
                            {currentPath}
                        </span>
                    </p>
                </div>

                <nav className="header__nav">
                    {navLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className={`navLink ${
                                currentPath === link.href
                                    ? "navLink--active"
                                    : ""
                            }`}
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>

				<button className="LanguageButton">
				<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 text-gray-500 dark:text-gray-400">
				<path strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
				</svg>
				<span>Languages</span>
				</button>
            </div>
        </header>
    );
}
